"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useId, useRef, useState, type CSSProperties } from "react";
import { scenes, schedules } from "@/lib/phone-app";
import { modes, type ModeId } from "@/lib/product";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const OFF_COLOR = "#404040";
const SLIDER_THUMB = 16;

const demoScene = scenes[0];
const demoBrightness = 60;

function centerOf(element: HTMLElement) {
  return {
    x: element.offsetLeft + element.offsetWidth / 2,
    y: element.offsetTop + element.offsetHeight / 2,
  };
}

function sliderPoint(slider: HTMLElement, value: number) {
  const track = slider.offsetWidth - SLIDER_THUMB;
  return {
    x: slider.offsetLeft + SLIDER_THUMB / 2 + (track * (value - 1)) / 99,
    y: centerOf(slider).y,
  };
}

export function PhoneMockup() {
  const [isOn, setIsOn] = useState(true);
  const [modeId, setModeId] = useState<ModeId>("relax");
  const [brightness, setBrightness] = useState(demoBrightness);
  const [isTouched, setIsTouched] = useState(false);
  const phoneRef = useRef<HTMLDivElement>(null);
  const fingerRef = useRef<HTMLSpanElement>(null);
  const demoRef = useRef<gsap.core.Timeline>(null);
  const modeGroup = useId();
  const brightnessId = useId();

  const mode = modes.find((item) => item.id === modeId) ?? modes[0];
  const color = isOn ? mode.hex : OFF_COLOR;
  const level = brightness / 100;

  function selectMode(id: ModeId) {
    setModeId(id);
    setIsOn(true);
  }

  function changeBrightness(value: number) {
    takeOver();
    setBrightness(value);
    setIsOn(true);
  }

  function selectScene(scene: (typeof scenes)[number]) {
    selectMode(scene.modeId);
    setBrightness(scene.brightness);
  }

  function takeOver() {
    demoRef.current?.kill();
    setIsTouched(true);
  }

  useGSAP(() => {
    const phone = phoneRef.current;
    const finger = fingerRef.current;
    if (!phone || !finger) return;

    const find = (name: string) => phone.querySelector<HTMLElement>(`[data-demo="${name}"]`)!;
    const ripple = finger.firstElementChild;

    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const demo = gsap.timeline({
        repeat: 2,
        repeatDelay: 0.6,
        scrollTrigger: {
          trigger: phone,
          start: "top 60%",
          end: "bottom 20%",
          toggleActions: "play pause resume pause",
        },
      });
      demoRef.current = demo;

      const moveTo = (point: () => { x: number; y: number }) =>
        demo.to(finger, {
          x: () => point().x,
          y: () => point().y,
          autoAlpha: 1,
          duration: 0.8,
          ease: "power2.inOut",
        });

      const tap = (name: string, action: () => void) => {
        moveTo(() => centerOf(find(name)));
        demo
          .to(finger, { scale: 0.75, duration: 0.15 })
          .call(action)
          .fromTo(ripple, { scale: 1, opacity: 0.8 }, { scale: 2.4, opacity: 0, duration: 0.6 })
          .to(finger, { scale: 1, duration: 0.2 }, "<")
          .to({}, { duration: 0.7 });
      };

      gsap.set(finger, { xPercent: -50, yPercent: -50, x: 144, y: 420 });

      tap("focus", () => selectMode("focus"));
      tap(demoScene.name, () => selectScene(demoScene));

      const level = { value: demoScene.brightness as number };
      const drag = { duration: 1.2, ease: "power1.inOut" };
      moveTo(() => sliderPoint(find("brightness"), demoScene.brightness));
      demo
        .to(finger, { scale: 0.75, duration: 0.15 })
        .to(finger, {
          x: () => sliderPoint(find("brightness"), demoBrightness).x,
          ...drag,
        })
        .to(
          level,
          {
            value: demoBrightness,
            onUpdate: () => setBrightness(Math.round(level.value)),
            ...drag,
          },
          "<",
        )
        .to(finger, { scale: 1, duration: 0.2 });

      tap("relax", () => selectMode("relax"));
      demo.to(finger, { autoAlpha: 0, duration: 0.4 });
    });
  });

  return (
    <div className="relative mx-auto w-fit" style={{ "--glow": color } as CSSProperties}>
      <div
        aria-hidden="true"
        className="absolute -inset-36 bg-(--glow) mask-[radial-gradient(closest-side,#000_45%,rgb(0_0_0/0.5)_65%,rgb(0_0_0/0.15)_83%,transparent)] transition-[opacity,background-color] duration-700"
        style={{ opacity: isOn ? 0.1 + level * 0.35 : 0 }}
      />

      <p className="relative mb-6 flex items-center justify-center gap-2.5 text-sm font-medium text-white">
        <span aria-hidden="true" className="relative flex size-2.5">
          {!isTouched && (
            <span className="absolute inset-0 rounded-full bg-(--glow) motion-safe:animate-ping" />
          )}
          <span className="size-2.5 rounded-full bg-(--glow) transition-colors duration-700" />
        </span>
        {isTouched ? "You're in control now." : "It's live. Tap anything."}
      </p>

      <div
        ref={phoneRef}
        onClickCapture={takeOver}
        onFocusCapture={takeOver}
        className="relative w-72 rounded-[2.75rem] border-[6px] border-neutral-800 bg-neutral-900 px-5 pt-12 pb-6 text-left text-white shadow-2xl"
      >
        {!isTouched && (
          <span
            ref={fingerRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute top-0 left-0 z-10 size-9 rounded-full border-2 border-white bg-neutral-400/60 shadow-lg ring-1 ring-black/30"
          >
            <span className="absolute inset-0 rounded-full border-2 border-white opacity-0" />
          </span>
        )}

        <div
          aria-hidden="true"
          className="absolute top-3 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-black"
        />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-neutral-400">Living room</p>
            <p className="font-semibold">Lumen</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label="Lamp power"
            onClick={() => setIsOn(!isOn)}
            className="relative h-7 w-12 cursor-pointer rounded-full bg-(--glow) transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ${isOn ? "translate-x-5" : ""}`}
            />
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="size-28 rounded-full bg-(--glow) transition-[background-color,box-shadow,opacity] duration-700"
            style={{
              opacity: isOn ? 0.5 + level * 0.5 : 1,
              boxShadow: isOn ? `0 0 ${16 + level * 48}px var(--glow)` : "none",
            }}
          />
          <p
            aria-live={isTouched ? "polite" : "off"}
            className="mt-4 text-sm text-neutral-300 tabular-nums"
          >
            {isOn ? `${mode.name} · ${mode.kelvin} K · ${brightness}%` : "Off"}
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="sr-only">Mode</legend>
          <div className="grid grid-cols-4 gap-2">
            {modes.map((item) => (
              <label
                key={item.id}
                data-demo={item.id}
                className="cursor-pointer rounded-xl bg-neutral-800 py-2 text-center text-xs transition hover:bg-neutral-700 active:scale-95 has-checked:bg-white has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
              >
                <input
                  type="radio"
                  name={modeGroup}
                  value={item.id}
                  checked={isOn && item.id === modeId}
                  onChange={() => selectMode(item.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className="mx-auto mb-1 block size-3 rounded-full"
                  style={{ backgroundColor: item.hex }}
                />
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-neutral-400">
            <label htmlFor={brightnessId}>Brightness</label>
            <span aria-hidden="true" className="tabular-nums">
              {brightness}%
            </span>
          </div>
          <input
            id={brightnessId}
            data-demo="brightness"
            type="range"
            min={1}
            max={100}
            value={brightness}
            onChange={(event) => changeBrightness(Number(event.target.value))}
            className="slider mt-2 w-full"
            style={{ "--level": (brightness - 1) / 99 } as CSSProperties}
          />
        </div>

        <h3 className="mt-5 text-xs text-neutral-400">Scenes</h3>
        <ul className="mt-2 grid grid-cols-3 gap-2">
          {scenes.map((scene) => (
            <li key={scene.name}>
              <button
                type="button"
                data-demo={scene.name}
                aria-pressed={isOn && scene.modeId === modeId && scene.brightness === brightness}
                onClick={() => selectScene(scene)}
                className="h-full w-full cursor-pointer rounded-xl bg-neutral-800 px-2 py-2 text-xs transition hover:bg-neutral-700 active:scale-95 aria-pressed:bg-white aria-pressed:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {scene.name}
              </button>
            </li>
          ))}
        </ul>

        <h3 className="mt-5 text-xs text-neutral-400">Schedule</h3>
        <ul className="mt-1 divide-y divide-white/10 text-xs">
          {schedules.map((schedule) => (
            <li key={schedule.name} className="flex justify-between py-2">
              <span>{schedule.name}</span>
              <span className="text-neutral-400 tabular-nums">
                {schedule.time} · {schedule.days}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
