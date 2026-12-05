
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

import CoffheeTradingChart from "./CoffheeTradingChart";
import CoffheeAMMPool from "./CoffheeAMMPool";

import {
  fetchSwapState,
  requestSwapWallet,
  getReadProvider,
} from "./lib/swap";

/* =====================================================
   CONFIGURATION
===================================================== */

const API_BASE =
  process.env.REACT_APP_API_URL || "http://localhost:3001";

const NETWORKS = {
  arbitrumSepolia: {
    key: "arbitrumSepolia",
    name: "Arbitrum Sepolia",
    shortName: "Arb Sepolia",
    privacyProvider: "Fhenix CoFHE",
    chainId: 421614,
    chainIdHex: "0x66eee",
    rpcUrl:
      process.env.REACT_APP_ARB_SEPOLIA_RPC_URL ||
      "https://sepolia-rollup.arbitrum.io/rpc",
    explorerUrl: "https://sepolia.arbiscan.io",
    hookAddress:
      "0xC4Dd117e53f9624ED2EE02e6c8CD662645F6e56A",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },

  ethereumSepolia: {
    key: "ethereumSepolia",
    name: "Ethereum Sepolia",
    shortName: "ETH Sepolia",
    privacyProvider: "Fhenix CoFHE",
    chainId: 11155111,
    chainIdHex: "0xaa36a7",
    rpcUrl:
      process.env.REACT_APP_ETH_SEPOLIA_RPC_URL ||
      "https://ethereum-sepolia-rpc.publicnode.com",
    explorerUrl: "https://sepolia.etherscan.io",
    hookAddress:
      "0x9F4524f7Ea61f368BB731033dC47f78aC6c22dEc",
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
};

const TABS = ["Trade", "Markets", "eAssets"];

/* =====================================================
   DEMO POOLS / ENCRYPTED POSITIONS
===================================================== */

const initialPositions = [
  {
    assetIndex: 0,
    pair: "eETH / eUSD",
    ticker: "cETH",
    tokenAddress:
      "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    exposure: "4,120 BPS",
    target: "5,000 BPS",
    drift: "880 BPS",
    lastDelta: "124 BPS",
    status: "Active Tracking",
    poolType: "Confidential Vault",
  },
  {
    assetIndex: 1,
    pair: "eFRAP / eUSD",
    ticker: "cFRAP",
    tokenAddress:
      "0x111111111117dc0aa78b770fa6a738034120c302",
    exposure: "2,450 BPS",
    target: "2,500 BPS",
    drift: "50 BPS",
    lastDelta: "12 BPS",
    status: "Balanced Delta",
    poolType: "Debt Instrument",
  },
  {
    assetIndex: 2,
    pair: "eBTC / eUSD",
    ticker: "cWBTC",
    tokenAddress:
      "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
    exposure: "1,890 BPS",
    target: "2,500 BPS",
    drift: "610 BPS",
    lastDelta: "95 BPS",
    status: "Evaluating Drift",
    poolType: "Encrypted Yield Pool",
  },
];

const mockPools = initialPositions.map((position) => ({
  id: `POOL-${position.assetIndex}`,
  ...position,
}));

/* =====================================================
   CONFIDENTIAL MARKETS (DEMO DATA)
===================================================== */

const structuredPools = [
  {
    id: "DDM-001",
    name: "Espresso Perp Carry Pool",
    type: "Dark Derivatives",
    maturity: "Open",
    apr: "14.80%",
    price: "$1.00",
    supply: "2,400",
    collateral: "eUSD",
    risk: "Medium",
    description:
      "A private pool for tokenized perpetual-position exposure with eUSD collateral.",
  },
  {
    id: "DCP-001",
    name: "Mocha Credit Pool",
    type: "Dark Credit",
    maturity: "180 Days",
    apr: "10.25%",
    price: "$96.20",
    supply: "1,150",
    collateral: "eUSD",
    risk: "Low-Medium",
    description:
      "A confidential credit pool for debt exposure, reserves, and yield.",
  },
  {
    id: "DDM-002",
    name: "Black Roast Hedge Pool",
    type: "Dark Derivatives",
    maturity: "30 Days",
    apr: "18.40%",
    price: "$1.00",
    supply: "760",
    collateral: "eUSD",
    risk: "High",
    description:
      "A private strategy pool for tokenized perpetual positions and derivatives.",
  },
];

/* =====================================================
   ENCRYPTED ASSET ROUTES
===================================================== */

function getEAssetRoutes(network) {
  const records = [
    [
      "eUSD",
      "Encrypted USD",
      network.name,
      "stablecoin",
      ["USD.e", "USDC", "USDT"],
      "USDC",
      "Stablecoin",
    ],
    [
      "eBTC",
      "Encrypted Bitcoin",
      "Ethereum Sepolia",
      "tBTC",
      ["tBTC"],
      "tBTC",
      "Crypto",
    ],
    [
      "eETH",
      "Encrypted Ether",
      "Ethereum Sepolia",
      "WETH",
      ["WETH"],
      "WETH",
      "Crypto",
    ],
    [
      "eLINK",
      "Encrypted LINK",
      "Ethereum Sepolia",
      "LINK",
      ["LINK"],
      "LINK",
      "Crypto",
    ],
    [
      "eHYPE",
      "Encrypted HYPE",
      "Ethereum Sepolia",
      "HYPE",
      ["HYPE"],
      "HYPE",
      "Crypto",
    ],
    [
      "eTSLA",
      "Encrypted Tesla bStock",
      "BNB Chain Testnet",
      "bTSLA",
      ["bTSLA"],
      "bTSLA",
      "Stocks",
    ],
    [
      "eNVDA",
      "Encrypted Nvidia bStock",
      "BNB Chain Testnet",
      "bNVDA",
      ["bNVDA"],
      "bNVDA",
      "Stocks",
    ],
    [
      "eAAPL",
      "Encrypted Apple bStock",
      "BNB Chain Testnet",
      "bAAPL",
      ["bAAPL"],
      "bAAPL",
      "Stocks",
    ],
  ];

  return records.map(
    ([
      symbol,
      name,
      sourceChain,
      sourceSymbol,
      acceptedCollateral,
      defaultCollateral,
      category,
    ]) => ({
      symbol,
      name,
      sourceChain,
      sourceSymbol,
      acceptedCollateral,
      defaultCollateral,
      category,
      destinationChain: network.name,
      route: `${network.key}-${sourceSymbol}-to-${symbol}`,
      backendEndpoint: "/api/mint-easset",
    })
  );
}

/* =====================================================
   ORIGINAL COFFHEE SVG LOGO
===================================================== */

function CoffheeLogoSvg({ className }) {
  return (
    <svg
      viewBox="0 0 350 450"
      className={className}
      style={{ width: 32, height: 32 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M 60 120 L 80 410 C 80 425, 95 435, 110 435 L 240 435 C 255 435, 270 425, 270 410 L 290 120 Z"
        fill="none"
        stroke="#a3e635"
        strokeWidth="18"
        strokeLinejoin="round"
      />
      <path
        d="M 40 100 L 310 100"
        stroke="#a3e635"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M 70 100 L 85 45 C 85 35, 95 25, 110 25 L 240 25 C 255 25, 265 35, 265 45 L 280 100"
        fill="none"
        stroke="#a3e635"
        strokeWidth="16"
        strokeLinejoin="round"
      />
      <path
        d="M 54 150 L 296 150"
        stroke="#a3e635"
        strokeWidth="16"
      />
      <path
        d="M 68 340 L 282 340"
        stroke="#a3e635"
        strokeWidth="16"
      />
      <path
        d="M 60 220 L 290 220"
        stroke="#a3e635"
        strokeWidth="12"
      />
      <path
        d="M 64 280 L 286 280"
        stroke="#a3e635"
        strokeWidth="12"
      />
      <circle
        cx="175"
        cy="250"
        r="42"
        fill="#111"
        stroke="#a3e635"
        strokeWidth="14"
      />
      <circle
        cx="175"
        cy="250"
        r="10"
        fill="#a3e635"
      />
    </svg>
  );
}

/* =====================================================
   SHARED TERMINAL COMPONENTS
===================================================== */

function InfoRow({ label, value, accent = false }) {
  return (
    <div className="cof-info-row">
      <span>{label}</span>
      <strong className={accent ? "cof-accent" : ""}>
        {value ?? "—"}
      </strong>
    </div>
  );
}

function InfoPanel({
  eyebrow,
  title,
  subtitle,
  children,
}) {
  return (
    <section className="cof-amm-panel cof-info-panel">
      <div className="cof-info-head">
        <span className="cof-eyebrow">
          {eyebrow}
        </span>

        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>

      <div className="cof-info-body">
        {children}
      </div>
    </section>
  );
}

function PanelBottom({ title, cards }) {
  return (
    <section className="cof-positions-panel cof-data-bottom">
      <div className="cof-bottom-heading">
        <h3>{title}</h3>
        <span>COFFHEE PRIVATE LIQUIDITY</span>
      </div>

      <div className="cof-bottom-cards">
        {cards.map((card) => (
          <div
            className="cof-bottom-card"
            key={card.title}
          >
            <span className="cof-eyebrow">
              {card.eyebrow}
            </span>

            <h4>{card.title}</h4>

            <p>{card.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =====================================================
   MAIN APP
===================================================== */

export default function App() {
  const [activeTab, setActiveTab] =
    useState("Trade");

  const [
    selectedNetworkKey,
    setSelectedNetworkKey,
  ] = useState("arbitrumSepolia");

  const selectedNetwork =
    NETWORKS[selectedNetworkKey];

  const schrodingerHookAddress =
    selectedNetwork.hookAddress;

  const [wallet, setWallet] =
    useState(null);

  const [hookLoading, setHookLoading] =
    useState(false);

  const [hookMessage, setHookMessage] =
    useState("");

  const [hookError, setHookError] =
    useState("");

  /* Private pool state */

  const [selectedPool, setSelectedPool] =
    useState(mockPools[2]);

  const [
    poolDepositToken,
    setPoolDepositToken,
  ] = useState("eUSD");

  const [
    poolDepositAmount,
    setPoolDepositAmount,
  ] = useState("");

  const [
    joinPoolMessage,
    setJoinPoolMessage,
  ] = useState("");

  const [rebalanceThreshold] =
    useState("150");

  const [volatilityBps] =
    useState("400");

  const [
    isPlanActive,
    setIsPlanActive,
  ] = useState(true);

  /* Decryption */

  const [
    targetEntityAddress,
    setTargetEntityAddress,
  ] = useState("");

  const [
    decryptOutput,
    setDecryptOutput,
  ] = useState("");

  const [
    isDecrypting,
    setIsDecrypting,
  ] = useState(false);

  const [
    viewerAddress,
    setViewerAddress,
  ] = useState("");

  /* Markets */

  const [
    selectedStructuredPool,
    setSelectedStructuredPool,
  ] = useState(structuredPools[0]);

  const [
    structuredDepositAmount,
    setStructuredDepositAmount,
  ] = useState("1");

  const [
    structuredActionMessage,
    setStructuredActionMessage,
  ] = useState("");

  const [marketQuery, setMarketQuery] =
    useState("");

  const [marketFilter, setMarketFilter] =
    useState("All");

  /* eAssets */

  const [
    selectedEAssetSymbol,
    setSelectedEAssetSymbol,
  ] = useState("eUSD");

  const [
    eAssetSourceToken,
    setEAssetSourceToken,
  ] = useState("USDC");

  const [
    eAssetDepositAmount,
    setEAssetDepositAmount,
  ] = useState("");

  const [
    eAssetLockPeriod,
    setEAssetLockPeriod,
  ] = useState("30 Days");

  const [
    eAssetMintMessage,
    setEAssetMintMessage,
  ] = useState("");

  const [assetQuery, setAssetQuery] =
    useState("");

  const [assetFilter, setAssetFilter] =
    useState("All");

  const eAssetRoutes = useMemo(
    () => getEAssetRoutes(selectedNetwork),
    [selectedNetwork]
  );

  const selectedEAsset =
    eAssetRoutes.find(
      (item) =>
        item.symbol === selectedEAssetSymbol
    ) || eAssetRoutes[0];

  /* =====================================================
     TABLE FILTERING
  ===================================================== */

  const visibleMarkets = useMemo(
    () =>
      structuredPools.filter((pool) => {
        const matchesType =
          marketFilter === "All" ||
          pool.type === marketFilter;

        const matchesQuery =
          `${pool.name} ${pool.id} ${pool.type} ${pool.collateral}`
            .toLowerCase()
            .includes(
              marketQuery.trim().toLowerCase()
            );

        return matchesType && matchesQuery;
      }),
    [marketFilter, marketQuery]
  );

  const visibleAssets = useMemo(
    () =>
      eAssetRoutes.filter((asset) => {
        const matchesCategory =
          assetFilter === "All" ||
          asset.category === assetFilter;

        const matchesQuery =
          `${asset.symbol} ${asset.name} ${asset.sourceSymbol} ${asset.category}`
            .toLowerCase()
            .includes(
              assetQuery.trim().toLowerCase()
            );

        return (
          matchesCategory && matchesQuery
        );
      }),
    [assetFilter, assetQuery, eAssetRoutes]
  );

  /* =====================================================
     NETWORK / BACKEND
  ===================================================== */

  const createNetworkPayload = () => ({
    network: selectedNetwork.key,
    networkName: selectedNetwork.name,
    chainId: selectedNetwork.chainId,
    hookAddress: schrodingerHookAddress,
    privacyProvider:
      selectedNetwork.privacyProvider,
  });

  useEffect(() => {
    setWallet(null);

    setHookMessage(
      `Network selected: ${selectedNetwork.name} / ${selectedNetwork.privacyProvider}`
    );

    setHookError("");
    setJoinPoolMessage("");
    setDecryptOutput("");
    setEAssetMintMessage("");
    setStructuredActionMessage("");
  }, [selectedNetwork]);

  useEffect(() => {
    if (activeTab !== "Trade") {
      return undefined;
    }

    let cancelled = false;

    async function loadHookContext() {
      try {
        setHookLoading(true);
        setHookError("");

        const provider =
          wallet?.provider ||
          (await getReadProvider(
            selectedNetwork
          ));

        await fetchSwapState(
          provider,
          wallet?.address,
          schrodingerHookAddress
        );
      } catch (error) {
        if (!cancelled) {
          setHookError(
            error?.message ||
              "Node communications reporting uninitialized plan metadata."
          );
        }
      } finally {
        if (!cancelled) {
          setHookLoading(false);
        }
      }
    }

    loadHookContext();

    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    wallet,
    selectedNetwork,
    schrodingerHookAddress,
  ]);

  const postToApi = async (
    endpoint,
    payload
  ) => {
    const response = await fetch(
      `${API_BASE}${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          ...createNetworkPayload(),
          ...payload,
        }),
      }
    );

    const type =
      response.headers.get(
        "content-type"
      ) || "";

    const data = type.includes(
      "application/json"
    )
      ? await response.json()
      : {
          message:
            await response.text(),
        };

    if (!response.ok) {
      throw new Error(
        data?.error ||
          data?.message ||
          `Request failed: ${response.status}`
      );
    }

    return data;
  };

  /* =====================================================
     WALLET
  ===================================================== */

  const handleNetworkChange = async (
    event
  ) => {
    const network =
      NETWORKS[event.target.value];

    setSelectedNetworkKey(network.key);
    setWallet(null);

    if (!window.ethereum) {
      return;
    }

    try {
      await window.ethereum.request({
        method:
          "wallet_switchEthereumChain",
        params: [
          {
            chainId:
              network.chainIdHex,
          },
        ],
      });
    } catch (error) {
      setHookError(
        error?.message ||
          `Unable to switch to ${network.name}.`
      );
    }
  };

  const handleConnectWallet =
    async () => {
      try {
        setHookError("");
        setHookMessage("");

        const connected =
          await requestSwapWallet(
            selectedNetwork
          );

        setWallet(connected);

        setHookMessage(
          `Node Authorized: ${connected.address.slice(
            0,
            6
          )}...${connected.address.slice(
            -4
          )} on ${selectedNetwork.name}`
        );
      } catch (error) {
        setHookError(
          error?.code === 4001 ||
            error?.code ===
              "ACTION_REJECTED"
            ? "Wallet connection rejected."
            : error?.message ||
                "Wallet connection failed."
        );
      }
    };

  /* =====================================================
     PRIVATE POOL ACTIONS
  ===================================================== */

  const handleJoinPool = async () => {
    try {
      setHookLoading(true);
      setHookError("");
      setHookMessage("");
      setJoinPoolMessage("");

      if (!wallet?.address) {
        throw new Error(
          "Connect your wallet before entering a pool."
        );
      }

      if (!selectedPool) {
        throw new Error(
          "Select a pool first."
        );
      }

      if (
        !poolDepositAmount ||
        Number(poolDepositAmount) <= 0
      ) {
        throw new Error(
          "Enter a valid deposit amount."
        );
      }

      const data = await postToApi(
        "/api/join-pool",
        {
          owner: wallet.address,
          pair: selectedPool.pair,
          assetIndex:
            selectedPool.assetIndex,
          depositToken:
            poolDepositToken,
          amount:
            poolDepositAmount,
          strategy:
            "Dark Pool JIT Rebalancing",
        }
      );

      setJoinPoolMessage(
        data.message ||
          `Pool entry request accepted for ${selectedPool.pair}.`
      );

      setHookMessage(
        data.txHash
          ? `Pool entry submitted: ${data.txHash}`
          : "Backend response received (no transaction hash supplied)."
      );
    } catch (error) {
      setHookError(
        error?.message ||
          "Unable to enter pool."
      );
    } finally {
      setHookLoading(false);
    }
  };

  const handleUpdateInputs =
    async () => {
      try {
        setHookLoading(true);
        setHookError("");
        setHookMessage("");

        const data = await postToApi(
          "/api/update-risk-inputs",
          {
            owner:
              wallet?.address,
            pair:
              selectedPool?.pair ||
              "eBTC / eUSD",
            strategy:
              "Dark Pool JIT Rebalancing",
            rebalanceThresholdBps:
              rebalanceThreshold,
            volatilityBps,
          }
        );

        setHookMessage(
          data.message ||
            (data.txHash
              ? `Risk settings updated: ${data.txHash}`
              : "Settings request accepted.")
        );
      } catch (error) {
        setHookError(
          error?.message ||
            "Update failed."
        );
      } finally {
        setHookLoading(false);
      }
    };

  const handleDeactivatePlan =
    async () => {
      if (
        !window.confirm(
          "Confirm pausing Dark Pool JIT strategy?"
        )
      ) {
        return;
      }

      try {
        setHookLoading(true);
        setHookError("");
        setHookMessage("");

        const data = await postToApi(
          "/api/deactivate-plan",
          {
            owner:
              wallet?.address,
            pair:
              selectedPool?.pair ||
              "eBTC / eUSD",
            strategy:
              "Dark Pool JIT Rebalancing",
          }
        );

        setIsPlanActive(false);

        setHookMessage(
          data.message ||
            "Plan pause request accepted."
        );
      } catch (error) {
        setHookError(
          error?.message ||
            "Pause failed."
        );
      } finally {
        setHookLoading(false);
      }
    };

  const handleMockRebalance =
    async () => {
      try {
        setHookLoading(true);
        setHookError("");
        setHookMessage("");

        const data = await postToApi(
          "/api/mock-rebalance",
          {
            owner:
              wallet?.address,
            pair:
              selectedPool?.pair ||
              "eBTC / eUSD",
            strategy:
              "Dark Pool JIT Rebalancing",
            rebalanceThresholdBps:
              rebalanceThreshold,
            volatilityBps,
          }
        );

        setHookMessage(
          data.message ||
            "Preview request accepted."
        );
      } catch (error) {
        setHookError(
          error?.message ||
            "Mock rebalance failed."
        );
      } finally {
        setHookLoading(false);
      }
    };

  /* =====================================================
     DECRYPTION
  ===================================================== */

  const handleDecryptPayload =
    async () => {
      try {
        setDecryptOutput("");

        if (!wallet?.address) {
          throw new Error(
            "Connect your wallet before requesting private details."
          );
        }

        if (
          !targetEntityAddress.trim()
        ) {
          throw new Error(
            "Target address required."
          );
        }

        setIsDecrypting(true);

        const data = await postToApi(
          "/api/encrypted-entity",
          {
            owner:
              wallet.address,
            target:
              targetEntityAddress,
            pair:
              selectedPool?.pair ||
              "eBTC / eUSD",
            strategy:
              "Dark Pool JIT Rebalancing",
          }
        );

        setDecryptOutput(
          JSON.stringify(
            data,
            null,
            2
          )
        );
      } catch (error) {
        setDecryptOutput(
          `[Decrypt Error] ${
            error?.message ||
            "Decrypt failed."
          }`
        );
      } finally {
        setIsDecrypting(false);
      }
    };

  const handleGrantRowAccess =
    async (
      assetIndex,
      ticker
    ) => {
      try {
        setHookError("");
        setHookMessage("");

        if (!wallet?.address) {
          throw new Error(
            "Connect your wallet before granting access."
          );
        }

        if (
          !viewerAddress.trim()
        ) {
          throw new Error(
            "Viewer address required."
          );
        }

        const data = await postToApi(
          "/api/grant-position-view-access",
          {
            owner:
              wallet.address,
            viewer:
              viewerAddress,
            assetIndex,
            ticker,
            pair:
              selectedPool?.pair ||
              "eBTC / eUSD",
            strategy:
              "Dark Pool JIT Rebalancing",
          }
        );

        setHookMessage(
          data.message ||
            "View-access request accepted."
        );
      } catch (error) {
        setHookError(
          error?.message ||
            "Grant access failed."
        );
      }
    };

  /* =====================================================
     eASSET MINTING
  ===================================================== */

  const handleSelectEAsset = (
    asset
  ) => {
    setSelectedEAssetSymbol(
      asset.symbol
    );

    setEAssetSourceToken(
      asset.defaultCollateral
    );

    setEAssetDepositAmount("");
    setEAssetMintMessage("");
    setHookError("");
  };

  const handleMintEAsset =
    async () => {
      try {
        setHookLoading(true);
        setHookError("");
        setEAssetMintMessage("");

        if (!wallet?.address) {
          throw new Error(
            "Connect your wallet before minting an eAsset."
          );
        }

        if (
          !eAssetDepositAmount ||
          Number(
            eAssetDepositAmount
          ) <= 0
        ) {
          throw new Error(
            "Enter a valid deposit amount."
          );
        }

        const data = await postToApi(
          selectedEAsset.backendEndpoint,
          {
            owner:
              wallet.address,
            mintAsset:
              selectedEAsset.symbol,
            route:
              selectedEAsset.route,
            sourceChain:
              selectedEAsset.sourceChain,
            destinationChain:
              selectedEAsset.destinationChain,
            collateralToken:
              eAssetSourceToken,
            amount:
              eAssetDepositAmount,
            lockPeriod:
              eAssetLockPeriod,
          }
        );

        setEAssetMintMessage(
          data.message ||
            "Mint request accepted by the backend."
        );
      } catch (error) {
        setHookError(
          error?.message ||
            "Mint route failed."
        );
      } finally {
        setHookLoading(false);
      }
    };

  /* =====================================================
     SHARED HEADER
  ===================================================== */

  const currentTitle = {
    Trade: "Dark Roast Pools",
    Markets: "Shielded Marketplace",
    eAssets: "Encrypted Assets",
  }[activeTab];

  const currentDescription = {
    Trade:
      "Confidential AMM liquidity and private strategy rebalancing.",
    Markets:
      "Explore confidential derivatives and credit pools without exposing your strategies.",
    eAssets:
      "Lock supported assets and mint encrypted Coffhee-only representations.",
  }[activeTab];

  const renderMarketHeader = (
    primary,
    secondary,
    status
  ) => (
    <div className="cof-market-header">
      <div className="cof-market-current">
        <strong>{primary}</strong>
        <span>{secondary}</span>
      </div>

      <div className="cof-market-status">
        <span>COFFHEE STATUS</span>
        <strong>{status}</strong>
      </div>

      <div className="cof-market-network">
        <span>
          Network:{" "}
          <b>{selectedNetwork.name}</b>
        </span>

        <span>
          Hook:{" "}
          <b>
            {schrodingerHookAddress.slice(0, 6)}
            ...
            {schrodingerHookAddress.slice(-4)}
          </b>
        </span>
      </div>
    </div>
  );

  /* =====================================================
     TRADE: PRIVATE POOL ENTRY
  ===================================================== */

  const renderPoolControls = () => (
    <aside className="cof-order-panel cof-entry-panel">
      <h3>Enter a Private Pool</h3>

      <p className="cof-muted">
        Deposit a Coffhee asset into a confidential
        AMM pool. Rebalancing follows your strategy
        settings.
      </p>

      <label
        className="cof-field-label"
        htmlFor="trade-pool"
      >
        Select Pool
      </label>

      <select
        id="trade-pool"
        className="cof-field"
        value={selectedPool?.pair || ""}
        onChange={(event) => {
          setSelectedPool(
            mockPools.find(
              (pool) =>
                pool.pair === event.target.value
            ) || null
          );

          setJoinPoolMessage("");
        }}
      >
        <option value="">
          Choose a Pool
        </option>

        {mockPools.map((pool) => (
          <option
            key={pool.id}
            value={pool.pair}
          >
            {pool.pair}
          </option>
        ))}
      </select>

      <label
        className="cof-field-label"
        htmlFor="trade-token"
      >
        Deposit Asset
      </label>

      <select
        id="trade-token"
        className="cof-field"
        value={poolDepositToken}
        onChange={(event) =>
          setPoolDepositToken(event.target.value)
        }
      >
        {[
          "eUSD",
          "eBTC",
          "eETH",
          "eLINK",
          "eHYPE",
          "eTSLA",
        ].map((token) => (
          <option key={token}>
            {token}
          </option>
        ))}
      </select>

      <label
        className="cof-field-label"
        htmlFor="trade-amount"
      >
        Amount
      </label>

      <input
        id="trade-amount"
        className="cof-field"
        type="number"
        min="0"
        step="any"
        placeholder="0.00"
        value={poolDepositAmount}
        onChange={(event) =>
          setPoolDepositAmount(
            event.target.value
          )
        }
      />

      {selectedPool && (
        <div className="cof-mini-summary">
          <strong>
            {selectedPool.pair}
          </strong>

          <InfoRow
            label="Pool type"
            value={selectedPool.poolType}
          />

          <InfoRow
            label="Status"
            value={selectedPool.status}
            accent
          />
        </div>
      )}

      <button
        className="cof-primary-btn"
        type="button"
        onClick={handleJoinPool}
        disabled={
          hookLoading ||
          !selectedPool ||
          !(Number(poolDepositAmount) > 0)
        }
      >
        {hookLoading
          ? "Entering Pool..."
          : "Enter Pool"}
      </button>

      <div className="cof-button-row">
        <button
          type="button"
          onClick={handleUpdateInputs}
          disabled={hookLoading}
        >
          Save Settings
        </button>

        {isPlanActive && (
          <button
            type="button"
            onClick={handleDeactivatePlan}
            disabled={hookLoading}
          >
            Pause
          </button>
        )}

        <button
          type="button"
          onClick={handleMockRebalance}
          disabled={hookLoading}
        >
          Preview
        </button>
      </div>

      {joinPoolMessage && (
        <p
          className="cof-success"
          role="status"
        >
          {joinPoolMessage}
        </p>
      )}

      <div className="cof-entry-divider" />

      <h4 className="cof-accent">
        🔒 DECRYPTION FIELD
      </h4>

      <input
        className="cof-field"
        type="text"
        placeholder="Target token, pool, or position address"
        value={targetEntityAddress}
        onChange={(event) =>
          setTargetEntityAddress(
            event.target.value
          )
        }
      />

      <button
        className="cof-primary-btn"
        type="button"
        onClick={handleDecryptPayload}
        disabled={isDecrypting}
      >
        {isDecrypting
          ? "Decrypting..."
          : "Decrypt Active Entity"}
      </button>

      {decryptOutput && (
        <pre className="cof-decrypt-output">
          {decryptOutput}
        </pre>
      )}

      {hookMessage && (
        <p
          className="cof-success"
          role="status"
        >
          {hookMessage}
        </p>
      )}

      {hookError && (
        <p
          className="cof-error"
          role="alert"
        >
          {hookError}
        </p>
      )}
    </aside>
  );

  /* =====================================================
     TRADE: ENCRYPTED POSITIONS
  ===================================================== */

  const renderPositions = () => (
    <section className="cof-positions-panel cof-trade-positions">
      <div className="cof-bottom-heading">
        <div>
          <h3>
            Active Multi-Asset Positions
          </h3>

          <span>
            DEMO POSITION DATA · HOOK{" "}
            {schrodingerHookAddress.slice(0, 8)}
            ...
          </span>
        </div>

        <label className="cof-viewer-label">
          Viewer Wallet

          <input
            type="text"
            placeholder="0xAuditorAddress..."
            value={viewerAddress}
            onChange={(event) =>
              setViewerAddress(
                event.target.value
              )
            }
          />
        </label>
      </div>

      <div className="cof-position-cards">
        {initialPositions.map((position) => (
          <div
            className="cof-position-card"
            key={position.assetIndex}
          >
            <div className="cof-position-title">
              <span className="cof-token-badge">
                INDEX {position.assetIndex}
              </span>

              <strong>
                {position.pair}
              </strong>
            </div>

            <p className="cof-muted">
              {position.poolType} ·{" "}
              {position.tokenAddress.slice(0, 6)}
              ...
              {position.tokenAddress.slice(-4)}
            </p>

            <div className="cof-position-metrics">
              <InfoRow
                label="Exposure"
                value={position.exposure}
              />

              <InfoRow
                label="Target"
                value={position.target}
              />

              <InfoRow
                label="Drift"
                value={position.drift}
              />

              <InfoRow
                label="Last delta"
                value={position.lastDelta}
                accent
              />
            </div>

            <p className="cof-success">
              ● {position.status}
            </p>

            <div className="cof-button-row">
              <button
                type="button"
                onClick={() =>
                  setTargetEntityAddress(
                    position.tokenAddress
                  )
                }
              >
                Push to Decryptor
              </button>

              <button
                type="button"
                onClick={() =>
                  handleGrantRowAccess(
                    position.assetIndex,
                    position.ticker
                  )
                }
              >
                Grant View Access
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  /* =====================================================
     TRADE SCREEN
  ===================================================== */

  const renderTrade = () => (
    <div className="hl-terminal-workspace cof-terminal">
      {renderMarketHeader(
        selectedPool?.pair ||
          "eBTC / eUSD",
        selectedPool?.poolType ||
          "Confidential AMM Pool",
        isPlanActive
          ? "● ACTIVE REBALANCE MONITORING"
          : "● DEACTIVATED PLAN"
      )}

      <div className="cof-terminal-grid">
        <section
          className="cof-chart-panel"
          aria-label="Demo OHLCV market chart"
        >
          <CoffheeTradingChart
            pair={
              selectedPool?.pair ||
              "eBTC / eUSD"
            }
          />
        </section>

        <section
          className="cof-amm-panel"
          aria-label="Confidential AMM analytics"
        >
          <CoffheeAMMPool
            pool={selectedPool}
            network={selectedNetwork}
            isPlanActive={isPlanActive}
          />
        </section>

        {renderPoolControls()}

        {renderPositions()}
      </div>
    </div>
  );

  /* =====================================================
     MARKETS SCREEN: MARKET TABLE
  ===================================================== */

  const renderMarkets = () => (
    <div className="hl-terminal-workspace cof-terminal cof-data-terminal">
      {renderMarketHeader(
        selectedStructuredPool.name,
        "Confidential derivatives & credit pools",
        "● MARKET EXPLORER · DEMO DATA"
      )}

      <div className="cof-terminal-grid">
        {/* LEFT: MARKET TABLE */}

        <section
          className="cof-chart-panel cof-table-panel"
          aria-label="Confidential markets table"
        >
          <div className="cof-table-heading">
            <div>
              <h3>Markets</h3>

              <p>
                Explore private AMM pools ·
                demo listings
              </p>
            </div>

            <span className="cof-token-badge">
              {visibleMarkets.length} POOLS
            </span>
          </div>

          <div className="cof-table-toolbar">
            <input
              aria-label="Search markets"
              placeholder="Search markets, pool type, or collateral"
              value={marketQuery}
              onChange={(event) =>
                setMarketQuery(
                  event.target.value
                )
              }
            />

            <div className="cof-filter-row">
              {[
                "All",
                "Dark Derivatives",
                "Dark Credit",
              ].map((filter) => (
                <button
                  type="button"
                  key={filter}
                  className={
                    marketFilter === filter
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setMarketFilter(filter)
                  }
                >
                  {filter === "All"
                    ? "All"
                    : filter === "Dark Derivatives"
                      ? "Derivatives"
                      : "Credit"}
                </button>
              ))}
            </div>
          </div>

          <div className="cof-table-scroll">
            <table className="cof-dense-table">
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Type</th>
                  <th>Est. yield*</th>
                  <th>Collateral</th>
                  <th>Risk</th>
                  <th>Capacity*</th>
                </tr>
              </thead>

              <tbody>
                {visibleMarkets.map((pool) => (
                  <tr
                    key={pool.id}
                    className={
                      selectedStructuredPool.id ===
                      pool.id
                        ? "selected"
                        : ""
                    }
                    onClick={() => {
                      setSelectedStructuredPool(
                        pool
                      );
                      setStructuredActionMessage(
                        ""
                      );
                    }}
                  >
                    <td>
                      <button
                        className="cof-row-selector"
                        type="button"
                        onClick={() => {
                          setSelectedStructuredPool(
                            pool
                          );

                          setStructuredActionMessage(
                            ""
                          );
                        }}
                      >
                        <strong>
                          {pool.name}
                        </strong>

                        <small>
                          {pool.id}
                        </small>
                      </button>
                    </td>

                    <td>{pool.type}</td>

                    <td className="cof-accent">
                      {pool.apr}
                    </td>

                    <td>{pool.collateral}</td>
                    <td>{pool.risk}</td>
                    <td>{pool.supply}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {visibleMarkets.length === 0 && (
              <p className="cof-empty">
                No matching markets.
              </p>
            )}
          </div>

          <p className="cof-table-footnote">
            *Estimated yields, entry prices
            and capacity are sample values;
            not live liquidity or investment offers.
          </p>
        </section>

        {/* MIDDLE: SELECTED MARKET */}

        <InfoPanel
          eyebrow="Selected Market"
          title={
            selectedStructuredPool.name
          }
          subtitle={
            selectedStructuredPool.description
          }
        >
          <InfoRow
            label="Pool ID"
            value={selectedStructuredPool.id}
          />

          <InfoRow
            label="Type"
            value={selectedStructuredPool.type}
          />

          <InfoRow
            label="Illustrative yield"
            value={selectedStructuredPool.apr}
            accent
          />

          <InfoRow
            label="Demo entry"
            value={selectedStructuredPool.price}
          />

          <InfoRow
            label="Maturity"
            value={selectedStructuredPool.maturity}
          />

          <InfoRow
            label="Risk"
            value={selectedStructuredPool.risk}
          />

          <InfoRow
            label="Collateral"
            value={selectedStructuredPool.collateral}
          />

          <div className="cof-route-caption">
            Confidential AMM · Uniswap v4
            PoolManager → Schrödinger Hook
          </div>
        </InfoPanel>

        {/* RIGHT: MARKET ENTRY */}

        <aside className="cof-order-panel cof-entry-panel">
          <h3>Enter Private Market</h3>

          <p className="cof-muted">
            Review the selected market and configure
            a demonstration deposit. No live
            transaction is sent by this control.
          </p>

          <label
            className="cof-field-label"
            htmlFor="market-selected"
          >
            Selected Market
          </label>

          <select
            id="market-selected"
            className="cof-field"
            value={selectedStructuredPool.id}
            onChange={(event) => {
              setSelectedStructuredPool(
                structuredPools.find(
                  (pool) =>
                    pool.id === event.target.value
                ) || structuredPools[0]
              );

              setStructuredActionMessage("");
            }}
          >
            {structuredPools.map((pool) => (
              <option
                key={pool.id}
                value={pool.id}
              >
                {pool.name}
              </option>
            ))}
          </select>

          <label
            className="cof-field-label"
            htmlFor="market-amount"
          >
            Deposit amount (
            {selectedStructuredPool.collateral})
          </label>

          <input
            id="market-amount"
            className="cof-field"
            type="number"
            min="0"
            step="any"
            value={structuredDepositAmount}
            onChange={(event) =>
              setStructuredDepositAmount(
                event.target.value
              )
            }
          />

          <div className="cof-mini-summary">
            <InfoRow
              label="Collateral"
              value={selectedStructuredPool.collateral}
            />

            <InfoRow
              label="Network"
              value={selectedNetwork.name}
            />

            <InfoRow
              label="Execution"
              value="Demo only"
              accent
            />
          </div>

          <button
            type="button"
            className="cof-primary-btn"
            onClick={() => {
              const amount = Number(
                structuredDepositAmount
              );

              setStructuredActionMessage(
                Number.isFinite(amount) &&
                  amount > 0
                  ? `Demo: configured ${amount} ${selectedStructuredPool.collateral} for ${selectedStructuredPool.name}. No on-chain deposit was sent.`
                  : "Enter a valid deposit amount."
              );
            }}
          >
            Preview Market Entry
          </button>

          {structuredActionMessage && (
            <p
              className="cof-success"
              role="status"
            >
              {structuredActionMessage}
            </p>
          )}

          <div className="cof-entry-divider" />

          <h4 className="cof-accent">
            🔒 CONFIDENTIAL EXECUTION
          </h4>

          <p className="cof-muted">
            Coffhee is an automated market maker.
            There is no order book; private strategy
            information is not published by this UI.
          </p>
        </aside>

        {/* BOTTOM: MARKET BENEFITS */}

        <PanelBottom
          title="Why Trade Confidentially?"
          cards={[
            {
              eyebrow: "STRATEGY PRIVACY",
              title: "Keep execution private",
              description:
                "Protect strategy settings and sensitive allocation details from casual public monitoring.",
            },
            {
              eyebrow: "AMM LIQUIDITY",
              title: "Trade through pools",
              description:
                "Coffhee uses AMM pools and a Uniswap v4 hook rather than a visible order book.",
            },
            {
              eyebrow: "AUTOMATED MANAGEMENT",
              title: "Private rebalancing",
              description:
                "Rebalancing conditions can be encrypted while execution and settlement still follow protocol rules.",
            },
          ]}
        />
      </div>
    </div>
  );

  /* =====================================================
     eASSETS SCREEN: ENCRYPTED ASSET TABLE
  ===================================================== */

  const renderEAssets = () => (
    <div className="hl-terminal-workspace cof-terminal cof-data-terminal">
      {renderMarketHeader(
        `${selectedEAsset.symbol} / ${selectedEAsset.sourceSymbol}`,
        "Coffhee-only encrypted asset route",
        "● ENCRYPTED ASSET DIRECTORY · DEMO ROUTES"
      )}

      <div className="cof-terminal-grid">
        {/* LEFT: ENCRYPTED ASSETS TABLE */}

        <section
          className="cof-chart-panel cof-table-panel"
          aria-label="Encrypted asset directory"
        >
          <div className="cof-table-heading">
            <div>
              <h3>Top Encrypted Assets</h3>

              <p>
                Supported eAsset route definitions ·
                demo catalog
              </p>
            </div>

            <span className="cof-token-badge">
              {visibleAssets.length} ASSETS
            </span>
          </div>

          <div className="cof-table-toolbar">
            <input
              aria-label="Search encrypted assets"
              placeholder="Search eBTC, eTSLA, source token..."
              value={assetQuery}
              onChange={(event) =>
                setAssetQuery(
                  event.target.value
                )
              }
            />

            <div className="cof-filter-row">
              {[
                "All",
                "Crypto",
                "Stocks",
                "Stablecoin",
              ].map((filter) => (
                <button
                  type="button"
                  key={filter}
                  className={
                    assetFilter === filter
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setAssetFilter(filter)
                  }
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="cof-table-scroll">
            <table className="cof-dense-table">
              <thead>
                <tr>
                  <th>Encrypted Asset</th>
                  <th>Category</th>
                  <th>Underlying</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Privacy</th>
                </tr>
              </thead>

              <tbody>
                {visibleAssets.map((asset) => (
                  <tr
                    key={asset.symbol}
                    className={
                      selectedEAsset.symbol ===
                      asset.symbol
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      handleSelectEAsset(asset)
                    }
                  >
                    <td>
                      <button
                        className="cof-row-selector"
                        type="button"
                        onClick={() =>
                          handleSelectEAsset(
                            asset
                          )
                        }
                      >
                        <strong>
                          {asset.symbol}
                        </strong>

                        <small>
                          {asset.name}
                        </small>
                      </button>
                    </td>

                    <td>
                      {asset.category}
                    </td>

                    <td>
                      {asset.sourceSymbol}
                    </td>

                    <td>
                      {asset.sourceChain}
                    </td>

                    <td>
                      {asset.destinationChain}
                    </td>

                    <td>
                      <span className="cof-private-tag">
                        CoFHE
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {visibleAssets.length === 0 && (
              <p className="cof-empty">
                No matching encrypted assets.
              </p>
            )}
          </div>

          <p className="cof-table-footnote">
            Route definitions are illustrative.
            Verify collateral contracts,
            cross-chain support, and actual
            mint availability before using real funds.
          </p>
        </section>

        {/* MIDDLE: SELECTED ASSET INFORMATION */}

        <InfoPanel
          eyebrow="Selected eAsset"
          title={selectedEAsset.symbol}
          subtitle={selectedEAsset.name}
        >
          <InfoRow
            label="Category"
            value={selectedEAsset.category}
          />

          <InfoRow
            label="Underlying"
            value={selectedEAsset.sourceSymbol}
          />

          <InfoRow
            label="Source"
            value={selectedEAsset.sourceChain}
          />

          <InfoRow
            label="Destination"
            value={selectedEAsset.destinationChain}
          />

          <InfoRow
            label="Privacy"
            value={selectedNetwork.privacyProvider}
            accent
          />

          <InfoRow
            label="Use"
            value="Inside Coffhee only"
          />

          <div className="cof-route-caption">
            Route key: {selectedEAsset.route}
          </div>

          <div className="cof-route-caption">
            Redemption model: burn eAsset →
            release underlying asset or enforceable
            rights (subject to settlement support).
          </div>
        </InfoPanel>

        {/* RIGHT: LOCK AND MINT */}

        <aside className="cof-order-panel cof-entry-panel">
          <h3>Lock & Mint eAsset</h3>

          <p className="cof-muted">
            Select an encrypted representation
            and prepare a collateral-backed
            mint request.
          </p>

          <label
            className="cof-field-label"
            htmlFor="asset-select"
          >
            Encrypted Asset
          </label>

          <select
            id="asset-select"
            className="cof-field"
            value={selectedEAsset.symbol}
            onChange={(event) =>
              handleSelectEAsset(
                eAssetRoutes.find(
                  (asset) =>
                    asset.symbol ===
                    event.target.value
                ) || eAssetRoutes[0]
              )
            }
          >
            {eAssetRoutes.map((asset) => (
              <option
                key={asset.symbol}
                value={asset.symbol}
              >
                {asset.symbol} · {asset.name}
              </option>
            ))}
          </select>

          <label
            className="cof-field-label"
            htmlFor="asset-collateral"
          >
            Collateral
          </label>

          <select
            id="asset-collateral"
            className="cof-field"
            value={eAssetSourceToken}
            onChange={(event) =>
              setEAssetSourceToken(
                event.target.value
              )
            }
          >
            {selectedEAsset.acceptedCollateral.map(
              (token) => (
                <option key={token}>
                  {token}
                </option>
              )
            )}
          </select>

          <label
            className="cof-field-label"
            htmlFor="asset-amount"
          >
            Amount
          </label>

          <input
            id="asset-amount"
            className="cof-field"
            type="number"
            min="0"
            step="any"
            placeholder="0.00"
            value={eAssetDepositAmount}
            onChange={(event) =>
              setEAssetDepositAmount(
                event.target.value
              )
            }
          />

          <label
            className="cof-field-label"
            htmlFor="asset-lock"
          >
            Lock Period
          </label>

          <select
            id="asset-lock"
            className="cof-field"
            value={eAssetLockPeriod}
            onChange={(event) =>
              setEAssetLockPeriod(
                event.target.value
              )
            }
          >
            {[
              "7 Days",
              "30 Days",
              "90 Days",
              "180 Days",
            ].map((value) => (
              <option key={value}>
                {value}
              </option>
            ))}
          </select>

          <div className="cof-mini-summary">
            <InfoRow
              label="Requested eAsset"
              value={selectedEAsset.symbol}
            />

            <InfoRow
              label="Collateral"
              value={eAssetSourceToken}
            />

            <InfoRow
              label="Destination"
              value={selectedNetwork.shortName}
            />

            <InfoRow
              label="Displayed receive amount"
              value={
                eAssetDepositAmount
                  ? `${eAssetDepositAmount} ${selectedEAsset.symbol} (estimate only)`
                  : "—"
              }
              accent
            />
          </div>

          <button
            type="button"
            className="cof-primary-btn"
            onClick={handleMintEAsset}
            disabled={
              hookLoading ||
              !(Number(eAssetDepositAmount) > 0)
            }
          >
            {hookLoading
              ? "Submitting..."
              : `Request Mint ${selectedEAsset.symbol}`}
          </button>

          {eAssetMintMessage && (
            <p
              className="cof-success"
              role="status"
            >
              {eAssetMintMessage}
            </p>
          )}

          {hookError && (
            <p
              className="cof-error"
              role="alert"
            >
              {hookError}
            </p>
          )}

          <p className="cof-muted">
            Mint requests require a compatible
            configured backend. This UI does not
            guarantee issuance or a 1:1 exchange rate.
          </p>
        </aside>

        {/* BOTTOM: HOW eASSETS WORK */}

        <PanelBottom
          title="How Coffhee eAssets Work"
          cards={[
            {
              eyebrow: "01 · CREATE",
              title: "Lock the underlying",
              description:
                "Supported collateral or enforceable position rights back the encrypted representation.",
            },
            {
              eyebrow: "02 · USE",
              title: "Trade privately",
              description:
                "eAssets are restricted to Coffhee's encrypted pools and internal settlement flows.",
            },
            {
              eyebrow: "03 · REDEEM",
              title: "Burn to release",
              description:
                "Burn the encrypted representation to claim the locked underlying or corresponding enforceable rights.",
            },
          ]}
        />
      </div>
    </div>
  );

  /* =====================================================
     MAIN LAYOUT
  ===================================================== */

  return (
    <div className="app-shell cof-trading-view">
      <div className="matrix-bg" />

      <header className="topbar">
        <div className="brand">
          <CoffheeLogoSvg
            className="logo-icon"
          />

          <div>
            <h1>COFFHEE</h1>

            <p>
              Encrypted Automated Market Maker
            </p>
          </div>
        </div>

        <nav
          className="nav-tabs"
          aria-label="Coffhee main sections"
        >
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`nav-tab ${
                activeTab === tab
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setActiveTab(tab)
              }
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="cof-nav-actions">
          <select
            aria-label="Select Coffhee network"
            value={selectedNetworkKey}
            onChange={handleNetworkChange}
          >
            <option value="arbitrumSepolia">
              Arbitrum Sepolia
            </option>

            <option value="ethereumSepolia">
              Ethereum Sepolia
            </option>
          </select>

          <button
            type="button"
            className="connect-btn"
            onClick={handleConnectWallet}
          >
            {wallet?.address
              ? `${wallet.address.slice(
                  0,
                  6
                )}...${wallet.address.slice(-4)}`
              : "Connect Wallet"}
          </button>
        </div>
      </header>

      <main className="main-content cof-terminal-main">
        <section className="hero-panel single-column cof-trade-page">
          <div className="hero-copy compact-hero">
            <span className="status-pill">
              Demo · {selectedNetwork.shortName}
            </span>

            <h2>{currentTitle}</h2>
            <p>{currentDescription}</p>
          </div>

          {activeTab === "Trade" &&
            renderTrade()}

          {activeTab === "Markets" &&
            renderMarkets()}

          {activeTab === "eAssets" &&
            renderEAssets()}
        </section>
      </main>
    </div>
  );
}
