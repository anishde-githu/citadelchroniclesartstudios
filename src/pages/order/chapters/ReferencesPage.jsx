import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import Uploader from "../components/Uploader.jsx";

const REFERENCE_TAGS = ["Face", "Pose", "Clothing", "Background", "Lighting", "Object", "Composition"];

export default function ReferencesPage() {
  const { state, setState } = useOrder();

  return (
    <>
      <p className="cco-step-subtitle">Upload photographs of the people, places, objects or existing work that should directly inform the artwork.</p>
      <Uploader
        list={state.references}
        onChange={(list) => setState((prev) => ({ ...prev, references: list }))}
        allowPrimary
        tagOptions={REFERENCE_TAGS}
        dzTitle="Drag photographs here, or browse"
        dzHint="Any number of images. Choose one as your primary reference."
      />
    </>
  );
}
