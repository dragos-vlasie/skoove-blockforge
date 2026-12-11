"use client";

import { useEffect, useState } from "react";

type Option = { value: string; label: string };
type Account = { account: string; currency: string; language: string; productId: string; groupId: string };
type VoucherContent = { title?: string; accounts?: Account[]; currency?: Option[]; languages?: Option[]; currencyLabel?: string; languageLabel?: string };
const scriptUrl = "https://cdn.giftup.app/dist/gift-up.js";

function hostedCheckout(account: Account) {
  const query = new URLSearchParams({ platform: "Hosted" });
  if (account.language) query.set("language", account.language);
  if (account.productId) query.set("productid", account.productId);
  if (account.groupId) query.set("groupid", account.groupId);
  return `https://giftup.app/place-order/${encodeURIComponent(account.account)}?${query}`;
}

export default function SkooveVoucher({ content }: { content: VoucherContent }) {
  const accounts = content.accounts ?? [];
  const [currency, setCurrency] = useState(accounts[0]?.currency ?? "");
  const [languages, setLanguages] = useState<Record<string, string>>({});
  const currencies = [...new Set(accounts.map((item) => item.currency))];
  const languageAccounts = accounts.filter((item) => item.currency === currency);
  const selection = languageAccounts.find((item) => item.language === languages[currency]) ?? languageAccounts[0] ?? accounts[0];
  const [providerFailed, setProviderFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!selection || document.querySelector(`script[src="${scriptUrl}"]`)) return;
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.addEventListener("error", () => { script.remove(); setProviderFailed(true); }, { once: true });
    document.head.append(script);
  }, [selection]);

  if (!selection) return null;
  return <section aria-label={content.currencyLabel || "Gift voucher checkout"} className="mx-auto my-6 w-full max-w-3xl">
    {content.title && <h2 data-cms-field="title" className="mb-4 text-center text-xl font-bold">{content.title}</h2>}
    {(currencies.length > 1 || languageAccounts.length > 1) && <div className="mb-5 flex flex-wrap justify-center gap-4">
      {currencies.length > 1 && <label className="grid gap-1 font-bold"><span data-cms-field="currencyLabel">{content.currencyLabel || "Currency"}</span>
        <select aria-label={content.currencyLabel || "Currency"} disabled={!ready} className="min-w-32 rounded border border-[#547a74] bg-white px-3 py-2 text-[#163936]" value={currency} onChange={(event) => setCurrency(event.target.value)}>
          {currencies.map((value) => <option key={value} value={value}>{content.currency?.find((option) => option.value.toLowerCase() === value)?.label || value.toUpperCase()}</option>)}
        </select>
      </label>}
      {Boolean(content.languages?.length) && <label className="grid gap-1 font-bold"><span data-cms-field="languageLabel">{content.languageLabel || "Language"}</span>
        <select aria-label={content.languageLabel || "Language"} disabled={!ready} className="min-w-32 rounded border border-[#547a74] bg-white px-3 py-2 text-[#163936]" value={selection.language} onChange={(event) => setLanguages({ ...languages, [currency]: event.target.value })}>
          {languageAccounts.map((item) => <option key={item.language} value={item.language}>{content.languages?.find((option) => option.value.toLowerCase() === item.language.toLowerCase())?.label || item.language}</option>)}
        </select>
      </label>}
    </div>}
    {!providerFailed && <div key={`${selection.currency}:${selection.language}`} className="gift-up-target min-h-64" data-site-id={selection.account} data-dnt="true" data-platform="Other" data-language={selection.language || undefined} data-product-id={selection.productId || undefined} data-group-id={selection.groupId || undefined} />}
    <a className="mt-2 inline-block text-sm text-[#1e4b49] underline" href={hostedCheckout(selection)} data-voucher-checkout>Gift Up</a>
  </section>;
}
