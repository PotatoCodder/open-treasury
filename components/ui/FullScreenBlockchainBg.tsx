import styles from "./BlockchainBg.module.css";

interface FullScreenBlockchainBgProps {
  /** Optional class override for positioning or opacity adjustments. */
  className?: string;
}

/**
 * Full-viewport six-cluster SVG blockchain background animation
 * with three distinct cluster shapes around the perimeter.
 *
 * Perimeter placement keeps the center viewport clear for hero copy or cards,
 * while reusing `BlockchainBg.module.css` cluster classes (`c1*`/`c2*`) to
 * stagger pulse cycles across opposite corners.
 */
export function FullScreenBlockchainBg({
  className = "",
}: FullScreenBlockchainBgProps) {
  const nodeColors =
    "fill-[#111B2E] stroke-sky-400 dark:fill-[#0c1322] dark:stroke-sky-400";
  const linkColors = "stroke-indigo-400 dark:stroke-indigo-400";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 opacity-25 select-none ${className}`}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Top-left: Angled V-chain */}
        <g>
          {/* Normalized pathLength=100 pairs with stroke-dasharray: 100 in CSS */}
          <path
            className={`${styles.link} ${styles.c1Link1} ${linkColors}`}
            pathLength={100}
            d="M110,160 L250,105"
          />
          <path
            className={`${styles.link} ${styles.c1Link2} ${linkColors}`}
            pathLength={100}
            d="M250,105 L380,195"
          />
          <rect
            className={`${styles.node} ${styles.c1Box1} ${nodeColors}`}
            x="96"
            y="146"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box2} ${nodeColors}`}
            x="236"
            y="91"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box3} ${nodeColors}`}
            x="366"
            y="181"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* 2. Top-Right: Straight horizontal chain (3 nodes) */}
        <g>
          <path
            className={`${styles.link} ${styles.c2Link1} ${linkColors}`}
            pathLength={100}
            d="M1030,145 L1160,145"
          />
          <path
            className={`${styles.link} ${styles.c2Link2} ${linkColors}`}
            pathLength={100}
            d="M1160,145 L1290,145"
          />
          <rect
            className={`${styles.node} ${styles.c2Box1} ${nodeColors}`}
            x="1016"
            y="131"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box2} ${nodeColors}`}
            x="1146"
            y="131"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box3} ${nodeColors}`}
            x="1276"
            y="131"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* 3. Middle-Left: Fork / L-branch shape (3 nodes) */}
        <g>
          <path
            className={`${styles.link} ${styles.c2Link1} ${linkColors}`}
            pathLength={100}
            d="M140,390 L140,515"
          />
          <path
            className={`${styles.link} ${styles.c2Link2} ${linkColors}`}
            pathLength={100}
            d="M140,515 L270,515"
          />
          <rect
            className={`${styles.node} ${styles.c2Box1} ${nodeColors}`}
            x="126"
            y="376"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box2} ${nodeColors}`}
            x="126"
            y="501"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box3} ${nodeColors}`}
            x="256"
            y="501"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* 4. Middle-Right: Angled V-chain (3 nodes) */}
        <g>
          <path
            className={`${styles.link} ${styles.c1Link1} ${linkColors}`}
            pathLength={100}
            d="M1120,440 L1245,380"
          />
          <path
            className={`${styles.link} ${styles.c1Link2} ${linkColors}`}
            pathLength={100}
            d="M1245,380 L1340,480"
          />
          <rect
            className={`${styles.node} ${styles.c1Box1} ${nodeColors}`}
            x="1106"
            y="426"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box2} ${nodeColors}`}
            x="1231"
            y="366"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box3} ${nodeColors}`}
            x="1326"
            y="466"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* 5. Bottom-Left: Straight horizontal chain (3 nodes) */}
        <g>
          <path
            className={`${styles.link} ${styles.c1Link1} ${linkColors}`}
            pathLength={100}
            d="M160,760 L290,760"
          />
          <path
            className={`${styles.link} ${styles.c1Link2} ${linkColors}`}
            pathLength={100}
            d="M290,760 L420,760"
          />
          <rect
            className={`${styles.node} ${styles.c1Box1} ${nodeColors}`}
            x="146"
            y="746"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box2} ${nodeColors}`}
            x="276"
            y="746"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c1Box3} ${nodeColors}`}
            x="406"
            y="746"
            width="28"
            height="28"
            rx="5"
          />
        </g>

        {/* 6. Bottom-Right: Fork / L-branch shape (3 nodes) */}
        <g>
          <path
            className={`${styles.link} ${styles.c2Link1} ${linkColors}`}
            pathLength={100}
            d="M1060,750 L1190,750"
          />
          <path
            className={`${styles.link} ${styles.c2Link2} ${linkColors}`}
            pathLength={100}
            d="M1190,750 L1190,630"
          />
          <rect
            className={`${styles.node} ${styles.c2Box1} ${nodeColors}`}
            x="1046"
            y="736"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box2} ${nodeColors}`}
            x="1176"
            y="736"
            width="28"
            height="28"
            rx="5"
          />
          <rect
            className={`${styles.node} ${styles.c2Box3} ${nodeColors}`}
            x="1176"
            y="616"
            width="28"
            height="28"
            rx="5"
          />
        </g>
      </svg>
    </div>
  );
}
