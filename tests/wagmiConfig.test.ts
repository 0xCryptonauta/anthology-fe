import { describe, expect, test } from "bun:test";

describe("wagmi RPC configuration", () => {
  test("uses Arbitrum's public RPC when no RPC is configured", async () => {
    const process = Bun.spawn(
      [
        "bun",
        "-e",
        'import("./src/wagmiConfig.ts").then(({ networks }) => console.log(JSON.stringify(networks[0].rpcUrls.default.http)))',
      ],
      {
        env: {
          ...globalThis.process.env,
          VITE_FACTORY_RPC: "",
          VITE_APP_VARIANT: "prod",
        },
        stdout: "pipe",
        stderr: "pipe",
      }
    );
    const [exitCode, stdout, stderr] = await Promise.all([
      process.exited,
      new Response(process.stdout).text(),
      new Response(process.stderr).text(),
    ]);

    expect({
      exitCode,
      stderr,
      networks: JSON.parse(stdout) as string[],
    }).toEqual({
      exitCode: 0,
      stderr: "",
      networks: ["https://arb1.arbitrum.io/rpc"],
    });
  });

  test("uses the page origin for WalletConnect metadata", async () => {
    const process = Bun.spawn(
      [
        "bun",
        "-e",
        'globalThis.window = { location: { origin: "https://memoria.inbytes.xyz" } }; import("./src/wagmiConfig.ts").then(({ WALLETCONNECT_PARAMETERS }) => console.log(JSON.stringify(WALLETCONNECT_PARAMETERS.metadata)))',
      ],
      {
        env: { ...globalThis.process.env, VITE_APP_VARIANT: "prod" },
        stdout: "pipe",
        stderr: "pipe",
      }
    );
    const [exitCode, stdout, stderr] = await Promise.all([
      process.exited,
      new Response(process.stdout).text(),
      new Response(process.stderr).text(),
    ]);

    expect({
      exitCode,
      stderr,
      metadata: JSON.parse(stdout) as unknown,
    }).toEqual({
      exitCode: 0,
      stderr: "",
      metadata: {
        name: "Anthology",
        description: "Collective memory",
        url: "https://memoria.inbytes.xyz",
        icons: ["https://memoria.inbytes.xyz/IB_icon.png"],
      },
    });
  });

  test("uses the dev icon for the dev variant", async () => {
    const process = Bun.spawn(
      [
        "bun",
        "-e",
        'globalThis.window = { location: { origin: "https://memoria.inbytes.xyz" } }; import("./src/wagmiConfig.ts").then(({ WALLETCONNECT_PARAMETERS }) => console.log(JSON.stringify(WALLETCONNECT_PARAMETERS.metadata)))',
      ],
      {
        env: { ...globalThis.process.env, VITE_APP_VARIANT: "dev" },
        stdout: "pipe",
        stderr: "pipe",
      }
    );
    const [exitCode, stdout, stderr] = await Promise.all([
      process.exited,
      new Response(process.stdout).text(),
      new Response(process.stderr).text(),
    ]);

    expect({
      exitCode,
      stderr,
      metadata: JSON.parse(stdout) as unknown,
    }).toEqual({
      exitCode: 0,
      stderr: "",
      metadata: {
        name: "Anthology",
        description: "Collective memory",
        url: "https://memoria.inbytes.xyz",
        icons: ["https://memoria.inbytes.xyz/IB_icon-dev.png"],
      },
    });
  });
});
