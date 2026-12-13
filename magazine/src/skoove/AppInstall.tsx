export type AppInstallContent = {
  installIcon?: string;
  installDescription?: string;
  installAction?: string;
  installDismiss?: string;
  installAppleLabel?: string;
  installAppleUrl?: string;
  installGoogleLabel?: string;
  installGoogleUrl?: string;
};

// Run before the page paints so a saved dismissal does not move the article.
const restoreAppInstall = `(() => {
  const banner = document.currentScript.previousElementSibling;
  const android = /Android/i.test(navigator.userAgent);
  const apple = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 2);
  banner.dataset.store = android ? "google" : apple ? "apple" : "none";
  const key = "skoove-app-install-dismissed";
  try {
    if (localStorage.getItem(key) === "yes") banner.open = false;
  } catch {}
  banner.querySelector("summary").addEventListener("click", () => {
    if (!banner.open) return;
    try { localStorage.setItem(key, "yes"); } catch {}
  });
})();`;

export default function AppInstall({ content }: { content: AppInstallContent }) {
  if (!content.installIcon || !content.installAction || !content.installAppleUrl || !content.installGoogleUrl) return null;
  const stores = [
    { key: "apple", label: content.installAppleLabel, url: content.installAppleUrl },
    { key: "google", label: content.installGoogleLabel, url: content.installGoogleUrl },
  ];
  return <>
    <details data-skoove-app-install data-store="apple" open
      className="relative h-[95px] bg-[#eaeaea] font-[Arial,sans-serif] text-[#0f2f31]">
      <summary aria-label={content.installDismiss || "Dismiss app banner"} className="absolute inset-y-0 left-0 grid w-[45px] cursor-pointer list-none place-items-center text-xl text-[#626b6b] focus-visible:outline-2 max-[380px]:w-[35px] [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true">×</span>
      </summary>
      <div className="ml-[50px] flex h-[95px] items-center gap-3 pr-4 max-[380px]:ml-[39px] max-[380px]:gap-2 max-[380px]:pr-2.5">
        <img data-cms-field="installIcon" src={content.installIcon} alt="" width={60} height={60} loading="lazy" className="size-[60px] max-[380px]:size-[50px]" />
        <div className="min-w-0 flex-1 leading-tight">
          <strong className="block text-sm">Skoove</strong>
          <span data-cms-field="installDescription" className="block text-xs">{content.installDescription}</span>
          {stores.map(store => <span key={store.key} data-skoove-store={store.key} className="block text-xs">{store.label}</span>)}
        </div>
        {stores.map(store => <a key={store.key} data-skoove-store={store.key} href={store.url} data-cms-field="installAction"
          className="shrink-0 py-3 text-center text-base text-[#237f72] no-underline hover:underline focus-visible:outline-2 max-[380px]:text-sm">{content.installAction}</a>)}
      </div>
    </details>
    <script dangerouslySetInnerHTML={{ __html: restoreAppInstall }} />
  </>;
}
