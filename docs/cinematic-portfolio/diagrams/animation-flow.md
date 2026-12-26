# Diagram — Multi-Layer Animation Pipeline

## Purpose
Details coordination between `ScrollVideoIntro`, `Overview` CSS keyframes, R3F `CameraRig`, and `sectionAssemblyStore` (`0.75x` scheduler) (`CURRENT IMPLEMENTATION`).

```mermaid
sequenceDiagram
    participant Scroll as Window Scroll / IntersectionObserver
    participant Intro as ScrollVideoIntro (1100vh)
    participant HeroObs as Overview Visibility Hook
    participant Store as sectionAssemblyStore (0.75x)
    participant Layer as CursorLayer (15 Agents)
    participant DOM as AssemblyTarget Wrappers

    Scroll->>Intro: progress [0..1]
    Intro->>Intro: rAF seeks video.currentTime (eps 0.016s)
    Scroll->>HeroObs: #hero in view >= 15% & tab visible
    HeroObs->>HeroObs: Run @keyframes zeroGravity on 6 logos (.is-floating)
    Scroll->>HeroObs: Scroll past #hero
    HeroObs->>HeroObs: Pause offscreen logos (.is-paused)

    Scroll->>Store: Section enters viewport (#about..#contact)
    Store->>Store: Dispatch up to 15 concurrent jobs (cap 15/6/4, stagger 90ms/0.75)
    loop Every Animation Frame
        Store->>Layer: ActiveCursorVisual (Cubic Bezier x,y + ghost + ripple)
        Store->>DOM: TargetRevealSnapshot (hidden -> picked -> carrying -> placing -> settled)
    end
    Note over DOM: pointer-events & focus enabled once state >= placing
```

## Key Invariants
- Hero CSS zero-gravity animations stay completely independent of the section cursor assembly queue.
- Each target ID in `SECTION_CHOREOGRAPHY` has single-cursor ownership (`no two cursors claim the same targetId`).
- Sound playback (`playChoreographyCue`) obeys mute preference (`false` default), cooldowns, voice cap (`5`), and forward-scroll guard.
