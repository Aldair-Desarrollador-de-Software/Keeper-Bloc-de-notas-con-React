import { COLOR_LABELS, NOTE_COLORS, type NoteColor } from "../types";

interface ColorPickerProps {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
  label?: string;
}

export function ColorPicker({ value, onChange, label = "Color de la nota" }: ColorPickerProps) {
  return (
    <div className="color-picker" role="radiogroup" aria-label={label}>
      {NOTE_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={COLOR_LABELS[color]}
          title={COLOR_LABELS[color]}
          className={`swatch swatch--${color}${value === color ? " is-selected" : ""}`}
          onClick={() => onChange(color)}
        />
      ))}
    </div>
  );
}
