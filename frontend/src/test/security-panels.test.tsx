import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GatewayStatePanel } from "@/components/GatewayStatePanel";
import { SessionDrilldown } from "@/components/SessionDrilldown";
import type { VPNSession } from "@/lib/types";

const SAMPLE_SESSION: VPNSession = {
  session_id: "sess-1234",
  capture_source: "pcap_upload",
  capture_file: "demo.pcap",
  timestamp: "2026-11-27T00:00:00Z",
  initiator_ip: "10.0.0.1",
  responder_ip: "10.0.0.2",
  ike: {
    version: "IKEv1",
    mode: "tunnel",
    aggressive_mode: true,
    encryption: "DES-CBC",
    integrity: "MD5",
    prf: "MD5",
    dh_group: "MODP1024",
    pfs_status: "disabled",
    auth_method: "PSK",
    ip_version: "IPv4",
    sa_lifetime_sec: 86400,
    vendor: "strongSwan",
    nat_traversal: false,
    fragmented_ike: false,
    capture_complete: true,
    anti_replay: true,
    confidence_source: "parser",
    inferred_fields: [],
    dpd_status: "disabled",
    dpd_interval_sec: null,
    retransmit_interval_ms: null,
    cert: null,
    msg_sizes: [120, 140],
    pqc_status: "classical",
    additional_key_exchanges: [],
    mode_confidence: null,
    gateway_fields: ["mode"],
    gateway_mismatches: ["pfs_status: wire disabled, swanctl.conf enabled"],
  },
  flow_features: {
    pkt_size_mean: 200,
    pkt_size_std: 12,
    pkt_size_p10: 180,
    pkt_size_p90: 220,
    iat_mean_ms: 20,
    iat_std_ms: 2,
    dir_ratio: 1,
    burst_count: 0,
    burst_gap_ratio: 0,
    payload_size_var_burst: 0,
    flow_duration_sec: 10,
    pkt_total: 100,
    rate_pps: 10,
  },
  traffic_prediction: {
    predicted_type: "VoIP",
    confidence: 0.92,
    model_version: "test-rf",
    abstained: false,
    top_features: [],
    timeline: [
      {
        offset_sec: 0,
        duration_sec: 4.9,
        predicted_type: "VoIP",
        confidence: 0.9,
        abstained: false,
        rate_pps: 10,
        dir_ratio: 1,
        pkt_total: 50,
      },
      {
        offset_sec: 5,
        duration_sec: 4.9,
        predicted_type: "Web",
        confidence: 0.85,
        abstained: false,
        rate_pps: 40,
        dir_ratio: 4,
        pkt_total: 200,
      },
    ],
  },
  security_assessment: {
    risk_score: 25,
    overall_severity: "CRITICAL",
    triggered_rules: ["R01", "R04", "R21"],
    findings: [
      {
        rule_id: "R01",
        description: "Broken encryption",
        severity: "CRITICAL",
        cve: null,
        standard: "NIST SP 800-77",
        remediation: "",
        inferred_from: [],
      },
    ],
    threat_matrix: [],
    ai_confidence: 0.92,
    metadata_exposure: {
      score: 75,
      level: "High",
      signals: [
        { signal: "traffic_type", level: "High", detail: "Traffic inferable as VoIP (92%)." },
      ],
    },
    compliance: [
      {
        baseline_id: "NIST-800-77r1",
        name: "NIST SP 800-77r1",
        status: "fail",
        violations: ["R01", "R04"],
        unassessed: [],
      },
      {
        baseline_id: "CNSA-2.0",
        name: "NSA CNSA 2.0",
        status: "not_assessed",
        violations: [],
        unassessed: ["AES-256"],
      },
    ],
  },
  reports: {
    executive_pdf: null,
    technical_html: null,
    json_export: null,
    cef_export: null,
  },
  packet_refs: [1, 2],
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Hidden backend features wired into UI", () => {
  it("renders gateway drift, compliance baselines, metadata exposure, and runs what-if simulation", async () => {
    const simResponse = {
      before: SAMPLE_SESSION.security_assessment,
      after: {
        ...SAMPLE_SESSION.security_assessment,
        risk_score: 100,
        overall_severity: "SAFE" as const,
        triggered_rules: [],
        findings: [],
        compliance: [
          {
            baseline_id: "NIST-800-77r1",
            name: "NIST SP 800-77r1",
            status: "pass" as const,
            violations: [],
            unassessed: [],
          },
          {
            baseline_id: "CNSA-2.0",
            name: "NSA CNSA 2.0",
            status: "pass" as const,
            violations: [],
            unassessed: [],
          },
        ],
      },
      changed: { encryption: ["DES-CBC", "AES-256-GCM"] },
      resolved_rules: ["R01", "R04", "R21"],
      new_rules: [],
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(simResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<SessionDrilldown session={SAMPLE_SESSION} jobId="job-1" onClose={() => undefined} />);

    expect(screen.getByTestId("gateway-mismatches")).toHaveTextContent("swanctl.conf enabled");
    expect(screen.getByTestId("compliance-section")).toHaveTextContent("NIST SP 800-77r1");
    expect(screen.getByTestId("metadata-exposure")).toHaveTextContent("75 / 100 · High");
    expect(screen.getByTestId("traffic-timeline")).toHaveTextContent("Tunnel activity timeline");

    fireEvent.click(screen.getByTestId("simulate-pqc-preset"));

    await waitFor(() => expect(screen.getByTestId("simulate-result")).toBeInTheDocument());
    expect(screen.getByTestId("simulate-result")).toHaveTextContent("100 (SAFE)");
    expect(screen.getByTestId("simulate-result")).toHaveTextContent("R01, R04, R21");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uploads pasted gateway state and triggers refresh", async () => {
    const onImported = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          records: 1,
          matched_sessions: 1,
          filled: { mode: 1 },
          mismatches: ["pfs_status: wire disabled, swanctl.conf enabled"],
          unmatched_records: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    render(<GatewayStatePanel jobId="job-1" onImported={onImported} />);

    fireEvent.click(screen.getByTestId("gateway-toggle"));
    fireEvent.change(screen.getByTestId("gateway-input"), {
      target: { value: "connections { vpn { version = 2 } }" },
    });
    fireEvent.click(screen.getByTestId("gateway-submit"));

    await waitFor(() => expect(screen.getByTestId("gateway-result")).toBeInTheDocument());
    expect(screen.getByTestId("gateway-result")).toHaveTextContent("updated 1 session");
    expect(onImported).toHaveBeenCalledTimes(1);
  });
});
