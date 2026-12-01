import React from "react";
import { Sparkles } from "lucide-react";
import TextField from "./TextField.jsx";
import SelectField from "./SelectField.jsx";
import ChipGroup from "./ChipGroup.jsx";
import CardSelect from "./CardSelect.jsx";
import ReferenceUploader from "./ReferenceUploader.jsx";
import { isFieldVisible } from "../data/questionnaires.js";

function DimensionsField({ field, value, onChange }) {
  const current = value || { preset: "", width: "", height: "", unit: "in" };
  const isCustom = current.preset === "Custom Dimensions";

  return (
    <div className="cco-field">
      <label className="cco-field-label">
        {field.label}
        {field.required && <span className="cco-req"> *</span>}
      </label>

      <div className="cco-chip-group">
        {(field.sizes || []).map((size) => (
          <button
            key={size}
            type="button"
            className={`cco-chip ${current.preset === size ? "selected" : ""}`}
            onClick={() =>
              onChange({
                ...current,
                preset: current.preset === size ? "" : size,
              })
            }
          >
            {size}
          </button>
        ))}
      </div>

      {isCustom && (
        <div className="cco-custom-dims cco-fade-in">
          <div className="cco-grid-3">
            <div className="cco-field" style={{ marginBottom: 0 }}>
              <label className="cco-field-label">Width</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 24"
                value={current.width || ""}
                onChange={(e) => onChange({ ...current, width: e.target.value })}
              />
            </div>
            <div className="cco-field" style={{ marginBottom: 0 }}>
              <label className="cco-field-label">Height</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 36"
                value={current.height || ""}
                onChange={(e) => onChange({ ...current, height: e.target.value })}
              />
            </div>
            <div className="cco-field" style={{ marginBottom: 0 }}>
              <label className="cco-field-label">Unit</label>
              <select
                value={current.unit || "in"}
                onChange={(e) => onChange({ ...current, unit: e.target.value })}
              >
                <option value="in">Inches (in)</option>
                <option value="cm">Centimetres (cm)</option>
                <option value="ft">Feet (ft)</option>
                <option value="px">Pixels (px)</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DynamicStepRenderer({
  step,
  answers,
  onAnswerChange,
  references,
  onReferencesChange,
}) {
  const fields = (step.fields || []).filter((f) => isFieldVisible(f, answers));

  return (
    <div className="cco-dynamic-step">
      {step.kind === "references" && (
        <div style={{ marginBottom: 26 }}>
          <ReferenceUploader
            list={references}
            onChange={onReferencesChange}
            allowDocuments={Boolean(step.allowDocuments)}
          />
        </div>
      )}

      {fields.map((field) => {
        const val = answers[field.id];
        const guidanceText =
          field.guidanceWhen && typeof val === "string" ? field.guidanceWhen[val] : "";

        return (
          <div key={field.id} className="cco-field-block">
            {field.type === "chips" && (
              <ChipGroup
                label={
                  <>
                    {field.label}
                    {field.required && <span className="cco-req"> *</span>}
                    {field.optional && <span className="cco-opt"> (Optional)</span>}
                  </>
                }
                options={field.options}
                selected={val || (field.multiple ? [] : "")}
                multiple={Boolean(field.multiple)}
                onChange={(next) => onAnswerChange(field.id, next)}
              />
            )}

            {field.type === "cards" && (
              <div className="cco-field">
                <label className="cco-field-label">
                  {field.label}
                  {field.required && <span className="cco-req"> *</span>}
                </label>
                <CardSelect
                  options={field.options}
                  selected={val || ""}
                  onChange={(next) => onAnswerChange(field.id, next)}
                />
              </div>
            )}

            {field.type === "select" && (
              <SelectField
                label={
                  <>
                    {field.label}
                    {field.required && <span className="cco-req"> *</span>}
                  </>
                }
                options={field.options}
                value={val || ""}
                onChange={(next) => onAnswerChange(field.id, next)}
                hint={field.hint}
              />
            )}

            {(field.type === "text" || field.type === "textarea") && (
              <TextField
                label={
                  <>
                    {field.label}
                    {field.required && <span className="cco-req"> *</span>}
                    {field.optional && <span className="cco-opt"> (Optional)</span>}
                  </>
                }
                textarea={field.type === "textarea"}
                value={val || ""}
                placeholder={field.placeholder}
                hint={field.hint}
                onChange={(next) => onAnswerChange(field.id, next)}
              />
            )}

            {field.type === "date" && (
              <TextField
                label={
                  <>
                    {field.label}
                    {field.required && <span className="cco-req"> *</span>}
                    {field.optional && <span className="cco-opt"> (Optional)</span>}
                  </>
                }
                type="date"
                value={val || ""}
                hint={field.hint}
                dictation={false}
                onChange={(next) => onAnswerChange(field.id, next)}
              />
            )}

            {field.type === "dimensions" && (
              <DimensionsField
                field={field}
                value={val}
                onChange={(next) => onAnswerChange(field.id, next)}
              />
            )}

            {guidanceText && (
              <div className="cco-guidance-box cco-fade-in">
                <Sparkles size={15} />
                <span>{guidanceText}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
