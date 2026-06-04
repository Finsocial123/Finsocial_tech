import gsap from 'gsap';

export type TimelineCard = gsap.core.Timeline & {
  toIndex: (index: number, vars?: gsap.TweenVars) => gsap.core.Tween;
  closestIndex: (setCurrent?: boolean) => number;
  current: () => number;
  next: (vars?: gsap.TweenVars) => gsap.core.Tween;
  previous: (vars?: gsap.TweenVars) => gsap.core.Tween;
  times: number[];
};

interface HorizontalLoopConfig {
  paused?: boolean;
  center?: boolean | string | Element;
  speed?: number;
  snap?: number | false;
  paddingRight?: number | string;
  repeat?: number;
  reversed?: boolean;
  draggable?: boolean;
  onChange?: (element: Element, index: number) => void;
}

const getClosest = (values: number[], value: number, wrap: number): number => {
  let i = values.length;
  let closest = 1e10;
  let index = 0;
  let d: number;
  while (i--) {
    d = Math.abs(values[i] - value);
    if (d > wrap / 2) d = wrap - d;
    if (d < closest) {
      closest = d;
      index = i;
    }
  }
  return index;
};

export function horizontalLoop(
  items: Array<Element | string>,
  config: HorizontalLoopConfig,
): TimelineCard {
  let timeline!: TimelineCard;
  items = gsap.utils.toArray(items);
  config = config || {};

  gsap.context(() => {
    let onChange = config.onChange,
      lastIndex = 0,
      tl = gsap.timeline({
        repeat: config.repeat,
        onUpdate:
          onChange &&
          function () {
            let i = (tl as TimelineCard).closestIndex();
            if (lastIndex !== i) {
              lastIndex = i;
              onChange!(items[i] as Element, i);
            }
          },
        paused: config.paused,
        defaults: { ease: 'none' },
        onReverseComplete: () =>
          tl.totalTime(tl.rawTime() + tl.duration() * 100),
      }) as TimelineCard,
      length = items.length,
      startX = (items[0] as HTMLElement).offsetLeft,
      times: number[] = [],
      widths: number[] = [],
      spaceBefore: number[] = [],
      xPercents: number[] = [],
      curIndex = 0,
      indexIsDirty = false,
      center = config.center,
      pixelsPerSecond = (config.speed || 1) * 100,
      snap =
        config.snap === false
          ? (v: number) => v
          : gsap.utils.snap(config.snap || 1),
      timeOffset = 0,
      container =
        center === true
          ? (items[0] as HTMLElement).parentNode
          : gsap.utils.toArray(center as string | Element)[0] ||
            (items[0] as HTMLElement).parentNode,
      totalWidth: number;

    const getTotalWidth = () => {
      const lastItem = items[length - 1] as HTMLElement;
      return (
        lastItem.offsetLeft +
        (xPercents[length - 1] / 100) * widths[length - 1] -
        startX +
        spaceBefore[0] +
        lastItem.offsetWidth * (gsap.getProperty(lastItem, 'scaleX') as number) +
        (parseFloat(config.paddingRight as string) || 0)
      );
    };

    const populateWidths = () => {
      let b1 = (container as Element).getBoundingClientRect(),
        b2: DOMRect;
      items.forEach((el, i) => {
        const item = el as HTMLElement;
        widths[i] = parseFloat(gsap.getProperty(item, 'width', 'px') as string);
        xPercents[i] = snap(
          (parseFloat(gsap.getProperty(item, 'x', 'px') as string) / widths[i]) *
            100 +
            (gsap.getProperty(item, 'xPercent') as number),
        );
        b2 = item.getBoundingClientRect();
        spaceBefore[i] = b2.left - (i ? b1.right : b1.left);
        b1 = b2;
      });
      gsap.set(items, { xPercent: (i) => xPercents[i] });
      totalWidth = getTotalWidth();
    };

    let timeWrap: (value: number) => number;

    const populateOffsets = () => {
      timeOffset = center
        ? (tl.duration() * ((container as HTMLElement).offsetWidth / 2)) / totalWidth
        : 0;
      center &&
        times.forEach((t, i) => {
          times[i] = timeWrap(
            tl.labels['label' + i] +
              (tl.duration() * widths[i]) / 2 / totalWidth -
              timeOffset,
          );
        });
    };

    const populateTimeline = () => {
      let i, item, curX, distanceToStart, distanceToLoop;
      tl.clear();
      for (i = 0; i < length; i++) {
        item = items[i] as HTMLElement;
        curX = (xPercents[i] / 100) * widths[i];
        distanceToStart = item.offsetLeft + curX - startX + spaceBefore[0];
        distanceToLoop =
          distanceToStart + widths[i] * (gsap.getProperty(item, 'scaleX') as number);
        tl.to(
          item,
          {
            xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
            duration: distanceToLoop / pixelsPerSecond,
          },
          0,
        )
          .fromTo(
            item,
            {
              xPercent: snap(
                ((curX - distanceToLoop + totalWidth) / widths[i]) * 100,
              ),
            },
            {
              xPercent: xPercents[i],
              duration:
                (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
              immediateRender: false,
            },
            distanceToLoop / pixelsPerSecond,
          )
          .add('label' + i, distanceToStart / pixelsPerSecond);
        times[i] = distanceToStart / pixelsPerSecond;
      }
      timeWrap = gsap.utils.wrap(0, tl.duration());
    };

    const refresh = (deep: boolean) => {
      let progress = tl.progress();
      tl.progress(0, true);
      populateWidths();
      deep && populateTimeline();
      populateOffsets();
      tl.progress(progress, true);
    };

    const onResize = () => refresh(true);

    gsap.set(items, { x: 0 });
    populateWidths();
    populateTimeline();
    populateOffsets();
    window.addEventListener('resize', onResize);

    function toIndex(index: number, vars?: gsap.TweenVars) {
      vars = vars || {};
      Math.abs(index - curIndex) > length / 2 &&
        (index += index > curIndex ? -length : length);
      let newIndex = gsap.utils.wrap(0, length, index),
        time = times[newIndex];
      if (time > tl.time() !== index > curIndex && index !== curIndex) {
        time += tl.duration() * (index > curIndex ? 1 : -1);
      }
      if (time < 0 || time > tl.duration()) {
        vars.modifiers = { time: timeWrap };
      }
      curIndex = newIndex;
      vars.overwrite = true;
      return vars.duration === 0
        ? tl.time(timeWrap(time))
        : tl.tweenTo(time, vars);
    }

    tl.toIndex = (index, vars) => toIndex(index, vars);
    tl.closestIndex = (setCurrent) => {
      let index = getClosest(times, tl.time(), tl.duration());
      if (setCurrent) {
        curIndex = index;
        indexIsDirty = false;
      }
      return index;
    };
    tl.current = () => (indexIsDirty ? tl.closestIndex(true) : curIndex);
    tl.next = (vars) => toIndex(tl.current() + 1, vars);
    tl.previous = (vars) => toIndex(tl.current() - 1, vars);
    tl.times = times;
    tl.progress(1, true).progress(0, true);

    if (config.reversed) {
      tl.vars.onReverseComplete!();
      tl.reverse();
    }

    // ── MUST assign timeline BEFORE the drag block so buttons always work ──
    tl.closestIndex(true);
    lastIndex = curIndex;
    onChange && onChange(items[curIndex] as Element, curIndex);
    timeline = tl; // ✅ assigned here, before any early returns below

    // ── Native drag (no Club plugins needed) ──────────────────────────────
    if (config.draggable) {
      const triggerEl = (items[0] as HTMLElement).parentNode as HTMLElement;

      // If there's no parent element just skip drag setup — buttons still work
      if (!triggerEl) {
        return () => window.removeEventListener('resize', onResize);
      }

      triggerEl.style.cursor = 'grab';

      let isDragging = false;
      let startPointerX = 0;
      let startProgress = 0;
      let wasPlaying = false;
      let lastX = 0;
      let lastTime = 0;
      let velocity = 0;
      let velocityRaf: number;

      const wrap = gsap.utils.wrap(0, 1);

      const snapToNearest = () => {
        const nearestIndex = tl.closestIndex(true);
        toIndex(nearestIndex, { duration: 0.35, ease: 'power2.out' });
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        startPointerX = e.clientX;
        startProgress = tl.progress();
        wasPlaying = !tl.paused();
        gsap.killTweensOf(tl);
        tl.pause();
        triggerEl.style.cursor = 'grabbing';
        triggerEl.setPointerCapture(e.pointerId);
        lastX = e.clientX;
        lastTime = performance.now();
        velocity = 0;
        cancelAnimationFrame(velocityRaf);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isDragging) return;
        const now = performance.now();
        const dt = now - lastTime;
        if (dt > 0) velocity = (e.clientX - lastX) / dt;
        lastX = e.clientX;
        lastTime = now;
        const draggedPx = e.clientX - startPointerX;
        const ratio = 1 / totalWidth;
        tl.progress(wrap(startProgress - draggedPx * ratio));
      };

      const onPointerUp = (_e: PointerEvent) => {
        if (!isDragging) return;
        isDragging = false;
        triggerEl.style.cursor = 'grab';

        const ratio = 1 / totalWidth;
        const momentumProgress = velocity * ratio;

        if (Math.abs(velocity) > 0.05) {
          const momentumDuration = 600;
          const startTime = performance.now();
          let prevEased = 0;

          const animateMomentum = () => {
            const elapsed = performance.now() - startTime;
            const t = Math.min(elapsed / momentumDuration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const delta = momentumProgress * (eased - prevEased);
            prevEased = eased;
            tl.progress(wrap(tl.progress() - delta));
            if (t < 1) {
              velocityRaf = requestAnimationFrame(animateMomentum);
            } else {
              snapToNearest();
            }
          };
          velocityRaf = requestAnimationFrame(animateMomentum);
        } else {
          snapToNearest();
        }

        if (wasPlaying) tl.play();
      };

      const onPointerCancel = () => {
        if (!isDragging) return;
        isDragging = false;
        triggerEl.style.cursor = 'grab';
        snapToNearest();
      };

      const onDragStart = (e: DragEvent) => e.preventDefault();

      triggerEl.addEventListener('pointerdown', onPointerDown);
      triggerEl.addEventListener('pointermove', onPointerMove);
      triggerEl.addEventListener('pointerup', onPointerUp);
      triggerEl.addEventListener('pointercancel', onPointerCancel);
      triggerEl.addEventListener('dragstart', onDragStart);

      return () => {
        triggerEl.removeEventListener('pointerdown', onPointerDown);
        triggerEl.removeEventListener('pointermove', onPointerMove);
        triggerEl.removeEventListener('pointerup', onPointerUp);
        triggerEl.removeEventListener('pointercancel', onPointerCancel);
        triggerEl.removeEventListener('dragstart', onDragStart);
        cancelAnimationFrame(velocityRaf);
        window.removeEventListener('resize', onResize);
      };
    }

    return () => window.removeEventListener('resize', onResize);
  });

  return timeline;
}