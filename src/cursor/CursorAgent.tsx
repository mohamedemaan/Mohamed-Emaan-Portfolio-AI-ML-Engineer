import { ActiveCursorVisual } from './cursorTypes';

interface CursorAgentProps {
  visual: ActiveCursorVisual;
}

export function CursorAgent({ visual }: CursorAgentProps) {
  const {
    agent,
    x,
    y,
    trailPoints,
    opacity,
    scale,
    showGhost,
    ghostText,
    ghostVariant,
    ghostWidth,
    ghostHeight,
    showSelectionBox,
    selectionWidth,
    selectionHeight,
    showGuide,
    guideX,
    guideY,
    snapRippleProgress,
    labelVisible,
  } = visual;

  if (opacity <= 0.01) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ opacity }}
    >
      {/* Subtle hairline alignment guide when snapping */}
      {showGuide && (
        <div
          className="pointer-events-none fixed inset-0"
          style={{ opacity: 0.35 }}
        >
          <div
            style={{
              position: 'fixed',
              left: `${guideX}px`,
              top: 0,
              bottom: 0,
              width: '1px',
              borderLeft: `1px dashed ${agent.color}`,
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: `${guideY}px`,
              left: 0,
              right: 0,
              height: '1px',
              borderTop: `1px dashed ${agent.color}`,
            }}
          />
        </div>
      )}

      {/* Smooth trailing path dots */}
      {trailPoints.map((pt, idx) => (
        <span
          key={idx}
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            width: `${Math.max(3, 6 - idx * 1.4)}px`,
            height: `${Math.max(3, 6 - idx * 1.4)}px`,
            borderRadius: '9999px',
            backgroundColor: agent.color,
            opacity: (0.42 - idx * 0.12) * opacity,
            transform: `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`,
          }}
        />
      ))}

      {/* Selection bounding box before pickup */}
      {showSelectionBox && (
        <div
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            width: `${selectionWidth}px`,
            height: `${selectionHeight}px`,
            borderRadius: '8px',
            border: `1px dashed ${agent.color}`,
            backgroundColor: `${agent.color}12`,
            transform: `translate3d(${x + 12}px, ${y + 10}px, 0)`,
          }}
        />
      )}

      {/* Carrying ghost element attached cleanly above-right of cursor */}
      {showGhost && (
        <div
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            transform: `translate3d(${x + 16}px, ${Math.max(12, y - 34)}px, 0)`,
          }}
        >
          {ghostVariant === 'image' ? (
            <div
              style={{
                width: '76px',
                height: '52px',
                borderRadius: '10px',
                border: `1px solid ${agent.color}`,
                background: `linear-gradient(135deg, ${agent.color}28, rgba(4, 7, 17, 0.88))`,
                boxShadow: `0 10px 28px rgba(0,0,0,0.55), 0 0 18px ${agent.glowColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: '#f8fafc',
                  textAlign: 'center',
                  lineHeight: 1.2,
                }}
              >
                {ghostText ?? 'Visual'}
              </span>
            </div>
          ) : ghostVariant === 'button' ? (
            <div
              style={{
                padding: '5px 12px',
                borderRadius: '9px',
                border: `1px solid ${agent.color}`,
                backgroundColor: `${agent.color}22`,
                color: '#f8fafc',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                boxShadow: `0 8px 22px ${agent.glowColor}`,
              }}
            >
              {ghostText ?? 'CTA'}
            </div>
          ) : ghostVariant === 'card' ? (
            <div
              style={{
                width: `${Math.min(160, ghostWidth)}px`,
                height: `${Math.min(50, ghostHeight)}px`,
                borderRadius: '10px',
                border: `1px solid ${agent.color}`,
                background: 'rgba(7, 11, 23, 0.84)',
                backdropFilter: 'blur(8px)',
                padding: '6px 10px',
                boxShadow: `0 12px 30px rgba(0,0,0,0.6), 0 0 16px ${agent.glowColor}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: '#f8fafc',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {ghostText ?? 'Module'}
              </span>
              <span
                style={{
                  height: '2px',
                  width: '55%',
                  borderRadius: '99px',
                  backgroundColor: agent.color,
                  opacity: 0.75,
                }}
              />
            </div>
          ) : ghostVariant === 'border' || ghostVariant === 'node' ? (
            <div
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                border: `1px solid ${agent.color}`,
                backgroundColor: 'rgba(4, 7, 17, 0.86)',
                color: agent.color,
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                whiteSpace: 'nowrap',
              }}
            >
              + {ghostText ?? 'Align'}
            </div>
          ) : (
            <div
              style={{
                padding: '4px 10px',
                borderRadius: '7px',
                border: `1px solid ${agent.color}aa`,
                backgroundColor: 'rgba(7, 11, 23, 0.88)',
                color: '#f8fafc',
                fontFamily: 'var(--font-display)',
                fontSize: '11px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                boxShadow: `0 8px 22px rgba(0,0,0,0.55), 0 0 14px ${agent.glowColor}`,
              }}
            >
              {ghostText}
            </div>
          )}
        </div>
      )}

      {/* Magnetic placement snap ripple */}
      {snapRippleProgress > 0 && snapRippleProgress < 1 && (
        <div
          style={{
            position: 'fixed',
            left: `${x}px`,
            top: `${y}px`,
            width: `${18 + snapRippleProgress * 28}px`,
            height: `${18 + snapRippleProgress * 28}px`,
            borderRadius: '9999px',
            border: `1.5px solid ${agent.color}`,
            opacity: (1 - snapRippleProgress) * 0.85,
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}

      {/* Primary Vector Pointer + Optional Transient Role Pill */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
          transformOrigin: 'top left',
          willChange: 'transform',
        }}
      >
        {/* Soft colored radial halo */}
        {agent.glow && (
          <div
            style={{
              position: 'absolute',
              left: '-10px',
              top: '-10px',
              width: '28px',
              height: '28px',
              borderRadius: '9999px',
              background: `radial-gradient(circle, ${agent.glowColor} 0%, transparent 72%)`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Collaborative design-tool pointer SVG */}
        <svg
          width="20"
          height="24"
          viewBox="0 0 20 24"
          fill="none"
          style={{
            filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.72))',
            display: 'block',
          }}
        >
          <path
            d="M2.2 1.8L17.4 10.6L10.3 12.6L7.4 19.6L2.2 1.8Z"
            fill={agent.color}
            stroke="#040711"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Compact transient role pill (only visible while entering/selecting without ghost overlap) */}
        {labelVisible && !showGhost && (
          <div
            style={{
              marginLeft: '14px',
              marginTop: '-4px',
              padding: '2px 7px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(4, 7, 17, 0.88)',
              border: `1px solid ${agent.color}88`,
              color: agent.color,
              fontFamily: 'var(--font-mono)',
              fontSize: '9.5px',
              fontWeight: 600,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
            }}
          >
            {agent.label}
          </div>
        )}
      </div>
    </div>
  );
}
