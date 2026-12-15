import styles from "./BlockchainBg.module.css";

interface BlockchainBgProps {
  /** Optional class override for positioning or opacity adjustments. */
  className?: string;
}

/**
 * Ephemeral three-cluster SVG blockchain background animation.
 * Uses `pathLength={100}` so CSS `stroke-dasharray: 100` animates every link uniformly
 * regardless of segment length, and spaces clusters outside focal text areas.
 */
export function BlockchainBg({ className = "" }: BlockchainBgProps) {
  const nodeColors =
    "fill-[#111B2E] stroke-sky-400 dark:fill-[#0c1322] dark:stroke-sky-400";
  const linkColors = "stroke-indigo-400 dark:stroke-indigo-400";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 opacity-25 select-none lg:opacity-35 ${className}`}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 800 780"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Cluster 1 (upper) */}
        <g>
          <path
            className={`${styles.link} ${styles.c1Link1} ${linkColors}`}
            pathLength={100}
            d="M120,170 L280,120"
          />
          <path
            className={`${styles.link} ${styles.c1Link2} ${linkColors}`}
            pathLength={100}
            d="M280,120 L430,210"
          />

          <rect
            className={`${styles.node} ${styles.c1Box1} ${nodeColors}`}
            x="106"
            y="156"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box2} ${nodeColors}`}
            x="266"
            y="106"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box3} ${nodeColors}`}
            x="416"
            y="196"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* Cluster 2 (middle-right — straight horizontal chain clear of the greeting) */}
        <g>
          <path
            className={`${styles.link} ${styles.c2Link1} ${linkColors}`}
            pathLength={100}
            d="M520,340 L625,340"
          />
          <path
            className={`${styles.link} ${styles.c2Link2} ${linkColors}`}
            pathLength={100}
            d="M625,340 L730,340"
          />

          <rect
            className={`${styles.node} ${styles.c2Box1} ${nodeColors}`}
            x="506"
            y="326"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box2} ${nodeColors}`}
            x="611"
            y="326"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box3} ${nodeColors}`}
            x="716"
            y="326"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* Cluster 3 (lower-right) */}
        <g>
          <path
            className={`${styles.link} ${styles.c1Link1} ${linkColors}`}
            pathLength={100}
            d="M350,550 L510,490"
          />
          <path
            className={`${styles.link} ${styles.c1Link2} ${linkColors}`}
            pathLength={100}
            d="M510,490 L670,580"
          />

          <rect
            className={`${styles.node} ${styles.c1Box1} ${nodeColors}`}
            x="336"
            y="536"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box2} ${nodeColors}`}
            x="496"
            y="476"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box3} ${nodeColors}`}
            x="656"
            y="566"
            width="28"
            height="28"
            rx="5"
          />
        </g>
      </svg>
    </div>
  );
}
