import { getTranslations } from "next-intl/server";

const KEYS = ["v1", "v2", "v3", "v4", "v5"] as const;

export default async function Values() {
  const t = await getTranslations("About.values");

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {KEYS.map((k, i) => (
        <div key={k} className="border border-hair p-6">
          <span className="font-serif text-xl text-deep">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mb-2 mt-2 text-2xl">{t(`${k}.title`)}</h3>
          <p className="text-sm text-soft">{t(`${k}.text`)}</p>
        </div>
      ))}
    </div>
  );
}