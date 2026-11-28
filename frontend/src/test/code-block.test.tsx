import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@animate-ui/react/primitives/code-block", async () => {
  const React = await import("react");
  return {
    useCodeWriting: () => ({ ref: React.createRef(), code: "conn", writing: true }),
    Content: ({ writing: _writing, cursor: _cursor, ...props }: React.ComponentProps<"pre"> & { writing?: boolean; cursor?: boolean }) => <pre {...props} />,
  };
});

import { CodeBlock } from "@/components/CodeBlock";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("copies the full remediation even while only its first characters are written", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const code = "conn secure-vpn\n    keyexchange=ikev2\n";
  render(<CodeBlock code={code} title="Remediation" filename="remediation.txt" />);
  fireEvent.click(screen.getByRole("button", { name: "Copy configuration" }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith("conn secure-vpn\n    keyexchange=ikev2\n"));
});