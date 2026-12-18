"use client";

import { useId, useState, type CSSProperties } from "react";
import { scenes, schedules } from "@/lib/phone-app";
import { modes, type ModeId } from "@/lib/product";

const OFF_COLOR = "#404040";

export function PhoneMockup() {
  const [isOn, setIsOn] = useState(true);
  const [modeId, setModeId] = useState<ModeId>("relax");
  const [brightness, setBrightness] = useState(60);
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
    setBrightness(value);
    setIsOn(true);
  }

  return (
    <div className="relative mx-auto w-fit" style={{ "--glow": color } as CSSProperties}>
      <div
        aria-hidden="true"
        className="absolute -inset-20 rounded-full bg-(--glow) blur-3xl transition-[opacity,background-color] duration-700"
        style={{ opacity: isOn ? 0.1 + level * 0.35 : 0 }}
      />

      <div className="relative w-72 rounded-[2.75rem] border-[6px] border-neutral-800 bg-neutral-900 px-5 pt-12 pb-6 text-left text-white shadow-2xl">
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
            className="relative h-7 w-12 rounded-full bg-(--glow) transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
          <p aria-live="polite" className="mt-4 text-sm text-neutral-300 tabular-nums">
            {isOn ? `${mode.name} · ${mode.kelvin} K · ${brightness}%` : "Off"}
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="sr-only">Mode</legend>
          <div className="grid grid-cols-4 gap-2">
            {modes.map((item) => (
              <label
                key={item.id}
                className="cursor-pointer rounded-xl bg-neutral-800 py-2 text-center text-xs transition-colors has-checked:bg-white has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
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
            type="range"
            min={1}
            max={100}
            value={brightness}
            onChange={(event) => changeBrightness(Number(event.target.value))}
            className="mt-2 w-full accent-(--glow)"
          />
        </div>

        <h3 className="mt-5 text-xs text-neutral-400">Scenes</h3>
        <ul className="mt-2 grid grid-cols-3 gap-2">
          {scenes.map((scene) => (
            <li key={scene.name}>
              <button
                type="button"
                aria-pressed={
                  isOn && scene.modeId === modeId && scene.brightness === brightness
                }
                onClick={() => {
                  selectMode(scene.modeId);
                  setBrightness(scene.brightness);
                }}
                className="h-full w-full rounded-xl bg-neutral-800 px-2 py-2 text-xs transition-colors aria-pressed:bg-white aria-pressed:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {scene.name}
              </button>
            </li>
          ))}
        </ul>

        <h3 className="mt-5 text-xs text-neutral-400">Schedule</h3>
        <ul className="mt-2 space-y-2 text-xs">
          {schedules.map((schedule) => (
            <li
              key={schedule.name}
              className="flex justify-between rounded-xl bg-neutral-800 px-3 py-2"
            >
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
