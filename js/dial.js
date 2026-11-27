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
  const R_INNER = 128;
  const R_OUTER = 206;
  const R_LABEL = 167;
  const R_HOUR = 232;
  const R_VERTEX = 118;
  const R_HOME_DOT = 118;
  const R_CENTRE_HIT = 104;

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

  function createDial(container) {
    const svg = el(
      'svg',
      {
        class: 'dial-svg',
        viewBox: '-260 -260 520 520',
        role: 'application',
        'aria-label': 'Rise and Harmonize — circle of fifths dial in C major',
      },
      container
    );

    // Subtle dark disc inside the ring to frame chord geometry & future clock hands.
    el(
      'circle',
      {
        class: 'dial-interior',
        cx: 0,
        cy: 0,
        r: R_INNER - 1,
      },
      svg
    );

    // Outer subtle hour numerals (12, 1..11) grounding the clock geometry.
    const hoursGroup = el('g', { class: 'hours-layer', 'aria-hidden': 'true' }, svg);
    for (const p of theory.PLACES) {
      const pt = theory.placeToPoint(p.place, R_HOUR);
      const label = el(
        'text',
        {
          class: p.inFan ? 'hour-numeral hour-numeral--lit' : 'hour-numeral',
          x: pt.x.toFixed(2),
          y: pt.y.toFixed(2),
        },
        hoursGroup
      );
      label.textContent = String(p.hour);
    }

    // Twelve interactive wedges of the circle of fifths.
    const wedgesGroup = el('g', { class: 'wedges-layer' }, svg);
    const wedgeNodes = new Map();

    for (const p of theory.PLACES) {
      const angleDeg = theory.placeToAngleDeg(p.place);
      const group = el(
        'g',
        {
          class: [
            'wedge',
            p.inFan ? 'wedge--lit' : 'wedge--dark',
            p.isHome ? 'wedge--home' : '',
            `wedge--${p.quality}`,
          ]
            .filter(Boolean)
            .join(' '),
          'data-place': p.place,
          'data-chord': p.chordSymbol,
          'data-in-fan': p.inFan ? 'true' : 'false',
          role: 'button',
          tabindex: p.inFan ? '0' : '-1',
          'aria-label': `${p.chordName}${p.isHome ? ', home' : ''}`,
        },
        wedgesGroup
      );

      el(
        'path',
        {
          class: 'wedge-shape',
          d: wedgePath(angleDeg, R_INNER, R_OUTER),
          fill: p.fill,
        },
        group
      );

      const labelPt = theory.placeToPoint(p.place, R_LABEL);

      if (p.isHome) {
        const chordText = el(
          'text',
          {
            class: 'wedge-label wedge-label--home',
            x: labelPt.x.toFixed(2),
            y: (labelPt.y - 6).toFixed(2),
            fill: p.ink,
          },
          group
        );
        chordText.textContent = p.chordSymbol;

        const homeText = el(
          'text',
          {
            class: 'wedge-sublabel',
            x: labelPt.x.toFixed(2),
            y: (labelPt.y + 15).toFixed(2),
            fill: p.ink,
          },
          group
        );
        homeText.textContent = 'home';
      } else {
        const chordText = el(
          'text',
          {
            class: p.inFan ? 'wedge-label wedge-label--lit' : 'wedge-label wedge-label--dark',
            x: labelPt.x.toFixed(2),
            y: labelPt.y.toFixed(2),
            fill: p.ink,
          },
          group
        );
        chordText.textContent = p.chordSymbol;
      }

      wedgeNodes.set(p.place, group);
    }

    // Permanent subtle home anchor dot at 12 o'clock on the inner rim.
    const homeDotPt = theory.placeToPoint(theory.HOME_PLACE, R_HOME_DOT);
    el(
      'circle',
      {
        class: 'home-anchor-dot',
        cx: homeDotPt.x.toFixed(2),
        cy: homeDotPt.y.toFixed(2),
        r: 4,
      },
      svg
    );

    // Chord polygon layer inside the open centre (same geometry language as art/time-is-a-chord.png).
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

    // Subtle centre pivot dot (echoes the clock face without crowding polygons).
    el(
      'circle',
      {
        class: 'centre-pivot',
        cx: 0,
        cy: 0,
        r: 3,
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

    let activePlace = null;
    let currentPolygonPlaces = [];

    function setActivePlace(place) {
      if (activePlace !== null && wedgeNodes.has(activePlace)) {
        wedgeNodes.get(activePlace).classList.remove('wedge--active');
      }
      activePlace = place;
      if (place !== null && wedgeNodes.has(place)) {
        wedgeNodes.get(place).classList.add('wedge--active');
      }
    }

    function showChordPolygon(places, options) {
      const opts = options || {};
      const rootPlace =
        typeof opts.rootPlace === 'number' ? theory.normalizePlace(opts.rootPlace) : places[0];
      const accentColor = opts.accentColor || '#f4945e';
      const outsideFan = Boolean(opts.outsideFan);

      polygonGroup.textContent = '';
      currentPolygonPlaces = places.slice();

      if (!places || places.length === 0) return;

      // Sort clockwise around the circle so polygon edges never self-intersect.
      const ordered = places.slice().sort((a, b) => a - b);
      const points = ordered.map((p) => theory.placeToPoint(p, R_VERTEX));
      const pointStr = points
        .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
        .join(' ');

      const shapeClass = outsideFan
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

      // Highlight any tritone diameter (two sounding places 6 hours / 180° apart).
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

      // Draw inner-rim vertex dots for each sounding place.
      for (const p of ordered) {
        const pt = theory.placeToPoint(p, R_VERTEX);
        const isRoot = p === rootPlace;
        el(
          'circle',
          {
            class: isRoot ? 'chord-vertex chord-vertex--root' : 'chord-vertex',
            cx: pt.x.toFixed(2),
            cy: pt.y.toFixed(2),
            r: isRoot ? 6 : 4.2,
            fill: isRoot ? accentColor : '#f7f3eb',
            'data-vertex-place': p,
          },
          polygonGroup
        );
      }
    }

    function clearVisuals() {
      setActivePlace(null);
      polygonGroup.textContent = '';
      currentPolygonPlaces = [];
    }

    function getWedgeElement(place) {
      return wedgeNodes.get(theory.normalizePlace(place)) || null;
    }

    function getState() {
      return {
        activePlace,
        polygonPlaces: currentPolygonPlaces.slice(),
      };
    }

    return {
      svg,
      centreHit,
      handsGroup,
      wedgeNodes,
      setActivePlace,
      showChordPolygon,
      clearVisuals,
      getWedgeElement,
      getState,
    };
  }

  return {
    createDial,
  };
});
