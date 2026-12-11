(function (root, factory) {
  const theory =
    typeof module === 'object' && module.exports
      ? require('./theory.js')
      : root.RiseAndHarmonize;
  const api = factory(theory);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (theory) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Full 3-ring Circle of Fifths with generous open centre for polygons & Piece 4 hands.
  const RINGS = {
    major: { rInner: 186, rOuter: 246, rLabel: 216 },
    minor: { rInner: 136, rOuter: 186, rLabel: 161 },
    dim: { rInner: 106, rOuter: 136, rLabel: 121 },
  };
  const R_HOUR = 266;
  const R_SCALE_ARC = 253;
  const R_CENTRE = 105;
  const R_VERTEX = 95;
  const R_CENTRE_HIT = 86;

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function wedgePath(centerDeg, rInner, rOuter) {
    const startRad = ((centerDeg - 15) * Math.PI) / 180;
    const endRad = ((centerDeg + 15) * Math.PI) / 180;

    const x1 = rOuter * Math.cos(startRad);
    const y1 = rOuter * Math.sin(startRad);
    const x2 = rOuter * Math.cos(endRad);
    const y2 = rOuter * Math.sin(endRad);
    const x3 = rInner * Math.cos(endRad);
    const y3 = rInner * Math.sin(endRad);
    const x4 = rInner * Math.cos(startRad);
    const y4 = rInner * Math.sin(startRad);

    return [
      `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  function arcPath(startDeg, endDeg, radius) {
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg * Math.PI) / 180;
    const x1 = radius * Math.cos(s);
    const y1 = radius * Math.sin(s);
    const x2 = radius * Math.cos(e);
    const y2 = radius * Math.sin(e);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  // Outlines the glowing 7-chord keystone of C major (F–C–G outer, Dm–Am–Em middle, B° inner).
  function keyCOutlinePath() {
    const deg = (d) => (d * Math.PI) / 180;
    const pt = (r, d) => `${(r * Math.cos(deg(d))).toFixed(2)} ${(r * Math.sin(deg(d))).toFixed(2)}`;
    const rOut = RINGS.major.rOuter;
    const rMid = RINGS.minor.rInner;
    const rIn = RINGS.dim.rInner;

    return [
      `M ${pt(rOut, -135)}`,
      `A ${rOut} ${rOut} 0 0 1 ${pt(rOut, -45)}`,
      `L ${pt(rMid, -45)}`,
      `A ${rMid} ${rMid} 0 0 0 ${pt(rMid, -75)}`,
      `L ${pt(rIn, -75)}`,
      `A ${rIn} ${rIn} 0 0 0 ${pt(rIn, -105)}`,
      `L ${pt(rMid, -105)}`,
      `A ${rMid} ${rMid} 0 0 0 ${pt(rMid, -135)}`,
      'Z',
    ].join(' ');
  }

  function createDial(container) {
    const svg = el(
      'svg',
      {
        class: 'dial-svg',
        viewBox: '-286 -286 572 572',
        role: 'application',
        'aria-label': 'Rise and Harmonize — full Circle of Fifths dial in C major',
      },
      container
    );

    // Whisper-subtle outer arc spanning the 7 scale-note places of C major (11 to 5).
    el(
      'path',
      {
        class: 'scale-fan-arc',
        d: arcPath(-135, 75, R_SCALE_ARC),
        'aria-hidden': 'true',
      },
      svg
    );

    // Subtle dark disc inside the 3 rings for chord polygons & Piece 4 clock hands.
    el(
      'circle',
      {
        class: 'dial-interior',
        cx: 0,
        cy: 0,
        r: R_CENTRE,
      },
      svg
    );

    // Outer clock hour numerals (12, 1..11) grounding the clock geometry.
    const hoursGroup = el('g', { class: 'hours-layer', 'aria-hidden': 'true' }, svg);
    for (const p of theory.PLACES) {
      const pt = theory.placeToPoint(p.place, R_HOUR);
      const label = el(
        'text',
        {
          class: p.inScale ? 'hour-numeral hour-numeral--scale' : 'hour-numeral',
          x: pt.x.toFixed(2),
          y: pt.y.toFixed(2),
        },
        hoursGroup
      );
      label.textContent = String(p.hour);
    }

    // All 36 playable chords across the 3 concentric rings (major, minor, dim).
    const wedgesGroup = el('g', { class: 'wedges-layer' }, svg);
    const wedgeNodes = new Map();

    for (const chord of theory.CHORDS) {
      const geom = RINGS[chord.ring];
      const angleDeg = theory.placeToAngleDeg(chord.slice);

      const group = el(
        'g',
        {
          class: [
            'wedge',
            `wedge--${chord.ring}`,
            chord.inKey ? 'wedge--lit' : 'wedge--muted',
            chord.isHome ? 'wedge--home' : '',
          ]
            .filter(Boolean)
            .join(' '),
          'data-chord-id': chord.id,
          'data-ring': chord.ring,
          'data-slice': chord.slice,
          'data-root-place': chord.rootPlace,
          'data-symbol': chord.symbol,
          'data-in-key': chord.inKey ? 'true' : 'false',
          role: 'button',
          tabindex: chord.inKey ? '0' : '-1',
          'aria-label': `${chord.name}${chord.isHome ? ', home' : ''}`,
        },
        wedgesGroup
      );

      el(
        'path',
        {
          class: 'wedge-shape',
          d: wedgePath(angleDeg, geom.rInner, geom.rOuter),
          fill: chord.inKey ? chord.fillLit : chord.fillDim,
        },
        group
      );

      const pt = theory.placeToPoint(chord.slice, geom.rLabel);
      const ink = chord.inKey ? chord.inkLit : chord.inkDim;

      if (chord.isHome) {
        const mainText = el(
          'text',
          {
            class: 'wedge-label wedge-label--home',
            x: pt.x.toFixed(2),
            y: (pt.y - 6).toFixed(2),
            fill: ink,
          },
          group
        );
        mainText.textContent = chord.symbol;

        const homeText = el(
          'text',
          {
            class: 'wedge-sublabel',
            x: pt.x.toFixed(2),
            y: (pt.y + 13).toFixed(2),
            fill: ink,
          },
          group
        );
        homeText.textContent = 'home';
      } else if (chord.subSymbol) {
        const topText = el(
          'text',
          {
            class: 'wedge-label wedge-label--major wedge-label--enharmonic',
            x: pt.x.toFixed(2),
            y: (pt.y - 8).toFixed(2),
            fill: ink,
          },
          group
        );
        topText.textContent = chord.symbol;

        const botText = el(
          'text',
          {
            class: 'wedge-label wedge-label--enharmonic-sub',
            x: pt.x.toFixed(2),
            y: (pt.y + 10).toFixed(2),
            fill: ink,
          },
          group
        );
        botText.textContent = chord.subSymbol;
      } else {
        const text = el(
          'text',
          {
            class: [
              'wedge-label',
              `wedge-label--${chord.ring}`,
              chord.inKey ? 'wedge-label--lit' : 'wedge-label--muted',
            ].join(' '),
            x: pt.x.toFixed(2),
            y: pt.y.toFixed(2),
            fill: ink,
          },
          group
        );
        text.textContent = chord.symbol;
      }

      wedgeNodes.set(chord.id, group);
    }

    // Subtle luminous hairline framing the 7-chord C major neighbourhood.
    el(
      'path',
      {
        class: 'key-neighbourhood-frame',
        d: keyCOutlinePath(),
        'aria-hidden': 'true',
      },
      svg
    );

    // Permanent warm home anchor dot at 12 o'clock on the centre rim.
    const homeDotPt = theory.placeToPoint(theory.HOME_PLACE, R_VERTEX);
    el(
      'circle',
      {
        class: 'home-anchor-dot',
        cx: homeDotPt.x.toFixed(2),
        cy: homeDotPt.y.toFixed(2),
        r: 3.6,
      },
      svg
    );

    // Open-centre chord polygon layer (connects sounding pitch classes to their clock hours).
    const polygonGroup = el(
      'g',
      {
        class: 'chord-polygon-layer',
        'aria-hidden': 'true',
      },
      svg
    );

    // Reserved mount point for Piece 4's live clock hands.
    const handsGroup = el(
      'g',
      {
        class: 'hands-layer',
        'aria-hidden': 'true',
      },
      svg
    );

    // Subtle clock centre pivot dot.
    el(
      'circle',
      {
        class: 'centre-pivot',
        cx: 0,
        cy: 0,
        r: 2.8,
      },
      svg
    );

    // Invisible centre hit target for pull-only chord detail inspection.
    const centreHit = el(
      'circle',
      {
        class: 'centre-hit-target',
        cx: 0,
        cy: 0,
        r: R_CENTRE_HIT,
        role: 'button',
        tabindex: '0',
        'aria-label': 'Reveal chord details',
      },
      svg
    );

    let activeChordId = null;
    let currentPolygonPlaces = [];

    function setActiveChord(chordId) {
      if (activeChordId !== null && wedgeNodes.has(activeChordId)) {
        wedgeNodes.get(activeChordId).classList.remove('wedge--active');
      }
      activeChordId = chordId;
      if (chordId !== null && wedgeNodes.has(chordId)) {
        wedgeNodes.get(chordId).classList.add('wedge--active');
      }
    }

    function showChordPolygon(places, options) {
      const opts = options || {};
      const rootPlace =
        typeof opts.rootPlace === 'number' ? theory.normalizePlace(opts.rootPlace) : places[0];
      const accentColor = opts.accentColor || '#f2846b';
      const outsideKey = Boolean(opts.outsideKey);

      polygonGroup.textContent = '';
      currentPolygonPlaces = places.slice();

      if (!places || places.length === 0) return;

      // Sort clockwise so polygon edges never self-intersect.
      const ordered = places.slice().sort((a, b) => a - b);
      const points = ordered.map((p) => theory.placeToPoint(p, R_VERTEX));
      const pointStr = points
        .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
        .join(' ');

      const shapeClass = outsideKey
        ? 'chord-polygon chord-polygon--outside'
        : 'chord-polygon';

      if (ordered.length >= 3) {
        el(
          'polygon',
          {
            class: shapeClass,
            points: pointStr,
            'data-places': ordered.join(','),
          },
          polygonGroup
        );
      } else if (ordered.length === 2) {
        el(
          'line',
          {
            class: shapeClass,
            x1: points[0].x.toFixed(2),
            y1: points[0].y.toFixed(2),
            x2: points[1].x.toFixed(2),
            y2: points[1].y.toFixed(2),
            'data-places': ordered.join(','),
          },
          polygonGroup
        );
      }

      // Accent any tritone diameter (two sounding places 6 hours / 180° apart).
      const tritones = theory.findTritonePairs(ordered);
      for (const [a, b] of tritones) {
        const ptA = theory.placeToPoint(a, R_VERTEX);
        const ptB = theory.placeToPoint(b, R_VERTEX);
        el(
          'line',
          {
            class: 'chord-tritone-line',
            x1: ptA.x.toFixed(2),
            y1: ptA.y.toFixed(2),
            x2: ptB.x.toFixed(2),
            y2: ptB.y.toFixed(2),
            'data-tritone': `${a}-${b}`,
          },
          polygonGroup
        );
      }

      // Draw inner-rim vertex dots aligned to the 12 pitch hours.
      for (const p of ordered) {
        const pt = theory.placeToPoint(p, R_VERTEX);
        const isRoot = p === rootPlace;
        el(
          'circle',
          {
            class: isRoot ? 'chord-vertex chord-vertex--root' : 'chord-vertex',
            cx: pt.x.toFixed(2),
            cy: pt.y.toFixed(2),
            r: isRoot ? 5.2 : 3.8,
            fill: isRoot ? accentColor : '#f7f3eb',
            'data-vertex-place': p,
          },
          polygonGroup
        );
      }
    }

    function clearVisuals() {
      setActiveChord(null);
      polygonGroup.textContent = '';
      currentPolygonPlaces = [];
    }

    // The face at alarm time (call 12): everything outside the key dims away, and the one obvious
    // touch glows. After the alarm, the wedge that was touched keeps a faint glow (DESIGN.md, "The
    // pull layer").
    let alarmMode = false;
    let glowChordId = null;
    let touchedChordId = null;

    function setAlarmMode(on) {
      alarmMode = Boolean(on);
      svg.classList.toggle('dial-svg--alarm', alarmMode);
    }

    function markOne(currentId, nextId, className) {
      if (currentId !== null && wedgeNodes.has(currentId)) {
        wedgeNodes.get(currentId).classList.remove(className);
      }
      if (nextId !== null && wedgeNodes.has(nextId)) {
        wedgeNodes.get(nextId).classList.add(className);
      }
      return nextId;
    }

    function setGlow(chordId) {
      glowChordId = markOne(glowChordId, chordId === undefined ? null : chordId, 'wedge--glow');
    }

    function setTouched(chordId) {
      touchedChordId = markOne(touchedChordId, chordId === undefined ? null : chordId, 'wedge--touched');
    }

    function getState() {
      return {
        activeChordId,
        polygonPlaces: currentPolygonPlaces.slice(),
        alarmMode,
        glowChordId,
        touchedChordId,
      };
    }

    return {
      svg,
      centreHit,
      handsGroup,
      wedgeNodes,
      setActiveChord,
      showChordPolygon,
      clearVisuals,
      setAlarmMode,
      setGlow,
      setTouched,
      getState,
    };
  }

  return {
    createDial,
  };
});
