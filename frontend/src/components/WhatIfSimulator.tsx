import { useEffect, useState } from "react";
import { simulateSession } from "@/lib/api";
import { SEVERITY_COLOR } from "@/lib/severity";
import type { SimulateRequest, SimulateResponse, VPNSession } from "@/lib/types";

const control =
  "rounded-md border border-separator bg-surface-raised px-2 py-1 text-[length:var(--text-caption)] text-label";

const ENCRYPTIONS = [
  "AES-256-GCM",
  "AES-128-GCM",
  "AES-256-CBC",
  "AES-128-CBC",
  "3DES-CBC",
  "DES-CBC",
];
const INTEGRITIES = ["AEAD", "SHA-256", "SHA-384", "SHA-512", "SHA1", "MD5"];
const DH_GROUPS = [
  "ECP384",
  "ECP256",
  "ECP521",
  "Curve25519",
  "MODP4096",
  "MODP3072",
  "MODP2048",
  "MODP1024",
];

function validAuth(auth: VPNSession["ike"]["auth_method"]): SimulateRequest["auth_method"] {
  return auth ?? "RSA";
}

function initialDraft(session: VPNSession): Omit<SimulateRequest, "session_id" | "job_id"> {
  const { ike } = session;
  return {
    version: ike.version,
    encryption: ike.encryption,
    integrity: ike.integrity,
    dh_group: ike.dh_group,
    pfs_status: ike.pfs_status,
    auth_method: validAuth(ike.auth_method),
    pqc_status: ike.pqc_status,
    aggressive_mode: ike.aggressive_mode,
  };
}

/**
 * Interactive what-if remediation simulator backed by POST /simulate.
 * Never mutates the stored capture; compares before vs. after rules & compliance.
 */
export function WhatIfSimulator({ session, jobId }: { session: VPNSession; jobId?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(() => initialDraft(session));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<SimulateResponse | null>(null);

  useEffect(() => {
    setDraft(initialDraft(session));
    setResult(null);
    setError(undefined);
  }, [session]);

  async function run(overrides: Omit<SimulateRequest, "session_id" | "job_id">) {
    setBusy(true);
    setError(undefined);
    try {
      const res = await simulateSession({
        session_id: session.session_id,
        job_id: jobId,
        ...overrides,
      });
      setResult(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function applyStrongPreset() {
    const strong: Omit<SimulateRequest, "session_id" | "job_id"> = {
      version: "IKEv2",
      encryption: "AES-256-GCM",
      integrity: "AEAD",
      dh_group: "ECP384",
      pfs_status: "enabled",
      auth_method: "ECDSA",
      pqc_status: "hybrid",
      aggressive_mode: false,
    };
    setDraft(strong);
    setExpanded(true);
    void run(strong);
  }

  const beforePass = result?.before.compliance.filter((c) => c.status === "pass").length ?? 0;
  const afterPass = result?.after.compliance.filter((c) => c.status === "pass").length ?? 0;

  return (
    <section data-testid="what-if-simulator" className="border-b border-separator px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[length:var(--text-subhead)] font-semibold">What-if simulator</h3>
          <p className="mt-0.5 text-[length:var(--text-caption)] text-label-tertiary">
            Preview how a cipher, PFS, or PQC upgrade changes risk and compliance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="simulate-pqc-preset"
            disabled={busy}
            onClick={applyStrongPreset}
            className="rounded-lg bg-accent px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-on-accent hover:bg-[var(--accent-pressed)] disabled:opacity-40"
          >
            {busy ? "Simulating…" : "Preview PQC upgrade"}
          </button>
          <button
            type="button"
            data-testid="simulate-toggle"
            onClick={() => setExpanded((v) => !v)}
            className={control}
          >
            {expanded ? "Hide controls" : "Customize"}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            IKE version
            <select
              value={draft.version}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  version: e.target.value as SimulateRequest["version"],
                  aggressive_mode: e.target.value === "IKEv2" ? false : d.aggressive_mode,
                }))
              }
              className={control}
            >
              <option value="IKEv2">IKEv2</option>
              <option value="IKEv1">IKEv1</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            Encryption
            <select
              value={draft.encryption}
              onChange={(e) => setDraft((d) => ({ ...d, encryption: e.target.value }))}
              className={control}
            >
              {!ENCRYPTIONS.includes(draft.encryption ?? "") && draft.encryption && (
                <option value={draft.encryption}>{draft.encryption}</option>
              )}
              {ENCRYPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            Integrity
            <select
              value={draft.integrity}
              onChange={(e) => setDraft((d) => ({ ...d, integrity: e.target.value }))}
              className={control}
            >
              {!INTEGRITIES.includes(draft.integrity ?? "") && draft.integrity && (
                <option value={draft.integrity}>{draft.integrity}</option>
              )}
              {INTEGRITIES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            DH group
            <select
              value={draft.dh_group}
              onChange={(e) => setDraft((d) => ({ ...d, dh_group: e.target.value }))}
              className={control}
            >
              {!DH_GROUPS.includes(draft.dh_group ?? "") && draft.dh_group && (
                <option value={draft.dh_group}>{draft.dh_group}</option>
              )}
              {DH_GROUPS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            PFS
            <select
              value={draft.pfs_status}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  pfs_status: e.target.value as SimulateRequest["pfs_status"],
                }))
              }
              className={control}
            >
              <option value="enabled">enabled</option>
              <option value="disabled">disabled</option>
              <option value="unknown">unknown</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[length:var(--text-caption)] text-label-secondary">
            PQC key exchange
            <select
              value={draft.pqc_status}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  pqc_status: e.target.value as SimulateRequest["pqc_status"],
                }))
              }
              className={control}
            >
              <option value="hybrid">hybrid (ML-KEM)</option>
              <option value="classical">classical</option>
              <option value="unknown">unknown</option>
            </select>
          </label>

          <div className="col-span-full flex items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="simulate-run"
              disabled={busy}
              onClick={() => void run(draft)}
              className="rounded-md border border-separator bg-surface-raised px-3 py-1 text-[length:var(--text-caption)] font-medium text-label hover:bg-surface-control disabled:opacity-40"
            >
              {busy ? "Running…" : "Run simulation"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-[length:var(--text-caption)] text-critical">
          Simulation failed. {error}
        </p>
      )}

      {result && (
        <div
          data-testid="simulate-result"
          className="mt-3 rounded-xl border border-separator bg-surface-raised p-3.5 text-[length:var(--text-footnote)]"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-label-secondary">Risk score</span>
              <span className="mono tabular font-semibold">{result.before.risk_score}</span>
              <span aria-hidden className="text-label-tertiary">
                →
              </span>
              <span
                className="mono tabular font-semibold"
                style={{ color: SEVERITY_COLOR[result.after.overall_severity] }}
              >
                {result.after.risk_score} ({result.after.overall_severity})
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 text-[length:var(--text-caption)]">
              <span className="text-label-secondary">Baselines passing:</span>
              <span className="mono tabular">
                {beforePass} → {afterPass} / {result.after.compliance.length}
              </span>
            </div>
          </div>

          {result.resolved_rules.length > 0 && (
            <p className="mt-2 text-[length:var(--text-caption)] text-label-secondary">
              Resolved: <span className="mono text-safe">{result.resolved_rules.join(", ")}</span>
            </p>
          )}
          {result.new_rules.length > 0 && (
            <p className="mt-1 text-[length:var(--text-caption)] text-label-secondary">
              New findings:{" "}
              <span className="mono text-critical">{result.new_rules.join(", ")}</span>
            </p>
          )}
          {result.resolved_rules.length === 0 && result.new_rules.length === 0 && (
            <p className="mt-2 text-[length:var(--text-caption)] text-label-tertiary">
              No change in triggered rules for these parameters.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
