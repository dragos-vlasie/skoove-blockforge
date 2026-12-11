"use client";

import CampaignPopup, { type PopupContent } from "./CampaignPopup";

export default function MobileTrialPopup(props: { content: PopupContent; preview?: boolean }) {
  return <CampaignPopup {...props} kind="mobile" />;
}
