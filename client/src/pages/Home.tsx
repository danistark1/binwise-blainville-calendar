import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Download,
  ExternalLink,
  MapPin,
  Plus,
  Recycle,
  Sprout,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  DEFAULT_SCHEDULES,
  generateCollections,
  isAnnualSchedule,
  mergeSchedules,
  parseScheduleJson,
  starterSchedule,
  type AnnualSchedule,
  type BinType,
  type CollectionEvent,
  type Sector,
} from "@/data/schedules";

const STORAGE_KEY = "binwise.annual-schedules.v1";
const PREFERENCE_KEY = "binwise.preferences.v1";

type Language = "en" | "fr";
type Preferences = { sector?: Sector; language?: Language; year?: number };

const text = {
  en: {
    city: "BLAINVILLE · COLLECTION CALENDAR",
    tagline: "The right bin. The right day.",
    year: "Schedule year",
    sector: "Your collection sector",
    chooseSector: "Choose the area that matches your address.",
    northSector: "North sector",
    southSector: "South sector",
    northDay: "Wednesday collection day",
    southDay: "Tuesday collection day",
    next: "NEXT COLLECTION",
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: "in {count} days",
    noCollection: "No collection dates remain in {year}",
    noCollectionDetail: "Choose another year or add the next official calendar.",
    putOut: "Put out the {bin} bin",
    putOutSingular: "Put out your {bin} bin",
    outBy: "Set it out after 8 p.m. the night before, or before 6 a.m. on collection day.",
    nextUp: "Coming up",
    nextUpDetail: "Your next collection dates",
    allCaughtUp: "Nothing else scheduled yet.",
    scheduleAtGlance: "Your weekly rhythm",
    rhythmDescription: "Household waste and recycling alternate each week. Organics are collected every Thursday.",
    collectionDay: "Collection day",
    north: "North",
    south: "South",
    blue: "Recycling",
    brown: "Organics",
    grey: "Household waste",
    blueBin: "Blue bin",
    brownBin: "Brown bin",
    greyBin: "Grey bin",
    blueShort: "Blue",
    brownShort: "Brown",
    greyShort: "Grey",
    recycling: "Recycling",
    organics: "Organics",
    garbage: "Household waste",
    sectorNote: "Not sure which sector you're in?",
    addressLookup: "Check your address with the City",
    officialCalendar: "Official 2027 calendar",
    sourceNote: "Schedule shown for residential buildings with nine units or fewer.",
    setOutTitle: "A quick reminder",
    curbTip: "Place bins at the curb with wheels toward your home and leave clear space around them.",
    manage: "Manage schedules",
    editorTitle: "Annual schedules",
    editorIntro: "Add the next year's collection pattern or update a saved year. Rules you save here stay on this device.",
    editorYear: "Year to set up",
    organicPickup: "Brown bin weekday",
    northPickup: "North mixed pickup weekday",
    southPickup: "South mixed pickup weekday",
    firstDate: "First pickup date",
    firstBin: "Bin on that first date",
    scheduleFor: "Schedule for {year}",
    chooseDay: "Choose a weekday",
    saveSchedule: "Save this year",
    saved: "Schedule saved on this device.",
    saveError: "Check the year and dates. Each first date must fall on its selected weekday.",
    export: "Export JSON",
    import: "Import JSON",
    imported: "Schedule file imported successfully.",
    importError: "Couldn't read that schedule file. Use a BinWise JSON export.",
    portability: "Export a JSON copy to move local schedules to another device or share them with the site maintainer. Local edits are not automatically published for everyone.",
    close: "Close",
    footer: "Made for Blainville residents",
    locale: "Language",
    weekday0: "Sunday",
    weekday1: "Monday",
    weekday2: "Tuesday",
    weekday3: "Wednesday",
    weekday4: "Thursday",
    weekday5: "Friday",
    weekday6: "Saturday",
  },
  fr: {
    city: "BLAINVILLE · CALENDRIER DES COLLECTES",
    tagline: "Le bon bac. Le bon jour.",
    year: "Année du calendrier",
    sector: "Votre secteur de collecte",
    chooseSector: "Choisissez le secteur correspondant à votre adresse.",
    northSector: "Secteur nord",
    southSector: "Secteur sud",
    northDay: "Collecte le mercredi",
    southDay: "Collecte le mardi",
    next: "PROCHAINE COLLECTE",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    inDays: "dans {count} jours",
    noCollection: "Il ne reste aucune collecte en {year}",
    noCollectionDetail: "Choisissez une autre année ou ajoutez le prochain calendrier officiel.",
    putOut: "Sortez le bac {bin}",
    putOutSingular: "Sortez votre bac {bin}",
    outBy: "Sortez-le après 20 h la veille ou avant 6 h le jour de la collecte.",
    nextUp: "À venir",
    nextUpDetail: "Vos prochaines collectes",
    allCaughtUp: "Aucune autre collecte prévue.",
    scheduleAtGlance: "Votre rythme de collecte",
    rhythmDescription: "Les ordures et le recyclage alternent chaque semaine. Les matières organiques sont ramassées tous les jeudis.",
    collectionDay: "Jour de collecte",
    north: "Nord",
    south: "Sud",
    blue: "Récupération",
    brown: "Matières organiques",
    grey: "Ordures ménagères",
    blueBin: "Bac bleu",
    brownBin: "Bac brun",
    greyBin: "Bac gris",
    blueShort: "Bleu",
    brownShort: "Brun",
    greyShort: "Gris",
    recycling: "Matières récupérables",
    organics: "Matières organiques",
    garbage: "Ordures ménagères",
    sectorNote: "Vous ne savez pas dans quel secteur vous êtes?",
    addressLookup: "Vérifiez votre adresse auprès de la Ville",
    officialCalendar: "Calendrier officiel 2027",
    sourceNote: "Horaire pour les résidences de neuf logements et moins.",
    setOutTitle: "Petit rappel",
    curbTip: "Placez les roues du bac du côté de la maison et laissez un dégagement autour du bac.",
    manage: "Gérer les calendriers",
    editorTitle: "Calendriers annuels",
    editorIntro: "Ajoutez l'horaire de l'année prochaine ou modifiez une année enregistrée. Les règles sont conservées sur cet appareil.",
    editorYear: "Année à configurer",
    organicPickup: "Jour du bac brun",
    northPickup: "Jour de collecte mixte — nord",
    southPickup: "Jour de collecte mixte — sud",
    firstDate: "Première date de collecte",
    firstBin: "Bac de cette première collecte",
    scheduleFor: "Horaire {year}",
    chooseDay: "Choisir un jour",
    saveSchedule: "Enregistrer l'année",
    saved: "Horaire enregistré sur cet appareil.",
    saveError: "Vérifiez l'année et les dates. Chaque première date doit correspondre au jour choisi.",
    export: "Exporter JSON",
    import: "Importer JSON",
    imported: "Fichier d'horaire importé avec succès.",
    importError: "Impossible de lire ce fichier. Utilisez un export JSON BinWise.",
    portability: "Exportez une copie JSON pour déplacer l'horaire vers un autre appareil ou le partager avec la personne qui gère le site. Les modifications locales ne sont pas publiées automatiquement pour tout le monde.",
    close: "Fermer",
    footer: "Conçu pour les résidents de Blainville",
    locale: "Langue",
    weekday0: "Dimanche",
    weekday1: "Lundi",
    weekday2: "Mardi",
    weekday3: "Mercredi",
    weekday4: "Jeudi",
    weekday5: "Vendredi",
    weekday6: "Samedi",
  },
} as const;

type TranslationKey = keyof typeof text.en;
const weekdays: number[] = [0, 1, 2, 3, 4, 5, 6];
const binTranslation: Record<BinType, TranslationKey> = {
  recycling: "recycling",
  organics: "organics",
  garbage: "garbage",
};
const binShortTranslation: Record<BinType, TranslationKey> = {
  recycling: "blueShort",
  organics: "brownShort",
  garbage: "greyShort",
};
const binColorName: Record<BinType, TranslationKey> = {
  recycling: "blueBin",
  organics: "brownBin",
  garbage: "greyBin",
};
const binVisual: Record<BinType, { label: string; color: string }> = {
  recycling: { label: "Blue recycling bin", color: "blue" },
  organics: { label: "Brown organics bin", color: "brown" },
  garbage: { label: "Grey household waste bin", color: "grey" },
};

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function dateFromIso(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

function getPreferences(): Preferences {
  try {
    const value = window.localStorage.getItem(PREFERENCE_KEY);
    return value ? JSON.parse(value) as Preferences : {};
  } catch {
    return {};
  }
}

function getSavedSchedules(): AnnualSchedule[] {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) return [];
    return parseScheduleJson(value);
  } catch {
    return [];
  }
}

function weekdayName(day: number, language: Language, t: (key: TranslationKey) => string): string {
  return t(`weekday${day}` as TranslationKey);
}

function formatDate(value: string, language: Language, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(language === "fr" ? "fr-CA" : "en-CA", options).format(dateFromIso(value));
}

function dayDistance(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

function BinIllustration({ bin, small = false, language }: { bin: BinType; small?: boolean; language: Language }) {
  const iconSize = small ? 20 : 58;
  return (
    <div className={`bin-illustration bin-${bin}${small ? " bin-small" : ""}`} role="img" aria-label={language === "fr" ? ({ recycling: "Bac bleu de récupération", organics: "Bac brun des matières organiques", garbage: "Bac gris des ordures" } as const)[bin] : binVisual[bin].label}>
      <div className="bin-lid"><span /></div>
      <div className="bin-body">
        {bin === "recycling" && <Recycle size={iconSize} strokeWidth={2.1} aria-hidden="true" />}
        {bin === "organics" && <Sprout size={iconSize} strokeWidth={2.0} aria-hidden="true" />}
        {bin === "garbage" && <Trash2 size={iconSize} strokeWidth={1.9} aria-hidden="true" />}
      </div>
      <div className="bin-wheels"><i /><i /></div>
    </div>
  );
}

function weekdayLabel(day: number, language: Language): string {
  const labelsEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const labelsFr = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  return (language === "fr" ? labelsFr : labelsEn)[day];
}

export default function Home() {
  const initialPreferences = getPreferences();
  const initialSchedules = mergeSchedules(DEFAULT_SCHEDULES, getSavedSchedules());
  const [sector, setSector] = useState<Sector>(initialPreferences.sector === "south" ? "south" : "north");
  const [language, setLanguage] = useState<Language>(initialPreferences.language === "fr" ? "fr" : "en");
  const [storedSchedules, setStoredSchedules] = useState<AnnualSchedule[]>(getSavedSchedules);
  const [selectedYear, setSelectedYear] = useState<number>(
    initialSchedules.some((item) => item.year === initialPreferences.year)
      ? initialPreferences.year!
      : 2027,
  );
  const [managerOpen, setManagerOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState<AnnualSchedule>(() => {
    const maxYear = Math.max(...initialSchedules.map((item) => item.year));
    return starterSchedule(maxYear + 1);
  });
  const t = (key: TranslationKey) => text[language][key] as string;
  const schedules = useMemo(() => mergeSchedules(DEFAULT_SCHEDULES, storedSchedules), [storedSchedules]);
  const schedule = schedules.find((item) => item.year === selectedYear);
  const todayIso = getTodayIso();
  const collections = useMemo(
    () => schedule ? generateCollections(schedule, sector) : [],
    [schedule, sector],
  );
  const upcoming = collections.filter((event) => event.date >= todayIso);
  const nextEvent = upcoming[0];

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCE_KEY, JSON.stringify({ sector, language, year: selectedYear }));
    } catch {
      // Private browsing modes may block persistence; the schedule remains usable for this visit.
    }
  }, [sector, language, selectedYear]);

  useEffect(() => {
    if (!schedules.some((item) => item.year === selectedYear)) {
      setSelectedYear(schedules.find((item) => item.year >= new Date().getFullYear())?.year ?? schedules[0]?.year ?? 2027);
    }
  }, [schedules, selectedYear]);

  function openManager() {
    const maxYear = Math.max(...schedules.map((item) => item.year));
    setDraft(starterSchedule(maxYear + 1));
    setNotice("");
    setManagerOpen(true);
  }

  function setDraftYear(year: number) {
    const existing = schedules.find((item) => item.year === year);
    setDraft(existing ?? starterSchedule(year));
    setNotice("");
  }

  function saveSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAnnualSchedule(draft)) {
      setNotice(t("saveError"));
      return;
    }
    const updated = mergeSchedules(schedules, [draft]);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ schedules: updated }));
    } catch {
      setNotice(language === "fr" ? "Le navigateur n'a pas pu enregistrer cet horaire." : "Your browser could not save this schedule.");
      return;
    }
    setStoredSchedules(updated);
    setSelectedYear(draft.year);
    setNotice(t("saved"));
  }

  function exportSchedules() {
    const blob = new Blob([JSON.stringify({ schedules }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `binwise-schedules-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importSchedules(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = parseScheduleJson(await file.text());
      const updated = mergeSchedules(schedules, imported);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ schedules: updated }));
      setStoredSchedules(updated);
      setSelectedYear(imported[0].year);
      setNotice(t("imported"));
    } catch {
      setNotice(t("importError"));
    }
    event.target.value = "";
  }

  const daysUntil = nextEvent ? dayDistance(todayIso, nextEvent.date) : -1;
  const sectorDay = schedule?.sectorSchedules[sector].weekday;
  const yearChoices = [...new Set(schedules.map((item) => item.year))].sort((a, b) => a - b);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="BinWise home">
            <span className="brand-mark"><Recycle size={21} strokeWidth={2.2} /></span>
            <span className="brand-name">binwise</span>
          </a>
          <div className="brand-context"><span>{t("city")}</span><span>{t("tagline")}</span></div>
          <div className="top-actions">
            <label className="sr-only" htmlFor="main-year">{t("year")}</label>
            <span className="year-control">
              <CalendarDays size={17} aria-hidden="true" />
              <select id="main-year" value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))} aria-label={t("year")}>
                {yearChoices.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
              <ChevronDown size={15} className="select-chevron" aria-hidden="true" />
            </span>
            <div className="language-switch" role="group" aria-label={t("locale")}>
              <button type="button" className={language === "en" ? "active" : ""} aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
              <button type="button" className={language === "fr" ? "active" : ""} aria-pressed={language === "fr"} onClick={() => setLanguage("fr")}>FR</button>
            </div>
            <button type="button" className="manage-button" onClick={openManager}><Plus size={17} /> <span>{t("manage")}</span></button>
          </div>
        </div>
      </header>

      <main id="top" className="main-content">
        <section className="sector-area" aria-labelledby="sector-heading">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><MapPin size={14} /> {t("sector")}</div>
              <p id="sector-heading" className="section-subtitle">{t("chooseSector")}</p>
            </div>
            <a className="lookup-link" href="https://blainville.ca/recherche-par-adresse" target="_blank" rel="noreferrer">
              {t("sectorNote")} <span>{t("addressLookup")} <ArrowUpRight size={14} /></span>
            </a>
          </div>
          <div className="sector-switch" role="group" aria-label={t("sector")}>
            {(["north", "south"] as const).map((item) => (
              <button key={item} type="button" className={`sector-option ${sector === item ? "selected" : ""}`} aria-pressed={sector === item} onClick={() => setSector(item)}>
                <span className={`sector-dot ${item}`}><MapPin size={17} /></span>
                <span className="sector-copy"><strong>{t(item === "north" ? "northSector" : "southSector")}</strong><small>{item === "north" ? t("northDay") : t("southDay")}</small></span>
                {sector === item && <Check className="sector-check" size={18} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </section>

        {nextEvent ? (
          <section className="collection-layout" aria-label={t("next")}>
            <article className={`next-card card-${nextEvent.bin}`}>
              <div className="next-card-copy">
                <div className="eyebrow next-eyebrow"><span className="status-dot" /> {t("next")}</div>
                <p className="next-date">{formatDate(nextEvent.date, language, { weekday: "long", month: "long", day: "numeric" })}</p>
                <div className="relative-day">{daysUntil === 0 ? t("today") : daysUntil === 1 ? t("tomorrow") : t("inDays").replace("{count}", String(daysUntil))}</div>
                <h1>{t("putOutSingular").replace("{bin}", t(binColorName[nextEvent.bin]).toLowerCase())}</h1>
                <p className="setout-tip"><Clock3 size={16} /> {t("outBy")}</p>
                <span className={`bin-label label-${nextEvent.bin}`}>{t(binTranslation[nextEvent.bin])}</span>
              </div>
              <div className="hero-bin-wrap"><BinIllustration bin={nextEvent.bin} language={language} /></div>
            </article>

            <aside className="upcoming-card">
              <div className="upcoming-head"><div><div className="eyebrow">{t("nextUp")}</div><p>{t("nextUpDetail")}</p></div><span className="upcoming-icon"><CalendarDays size={19} /></span></div>
              <div className="upcoming-list">
                {upcoming.slice(1, 6).map((event, index) => (
                  <div className="upcoming-row" key={`${event.date}-${event.bin}-${index}`}>
                    <div className="mini-date"><strong>{formatDate(event.date, language, { day: "numeric" })}</strong><span>{formatDate(event.date, language, { month: "short" }).replace(".", "")}</span></div>
                    <div className={`upcoming-bin-dot dot-${event.bin}`} />
                    <div className="upcoming-detail"><strong>{t(binShortTranslation[event.bin])} bin</strong><span>{formatDate(event.date, language, { weekday: "short" })}</span></div>
                    <BinIllustration bin={event.bin} small language={language} />
                  </div>
                ))}
                {upcoming.length < 2 && <p className="empty-small">{t("allCaughtUp")}</p>}
              </div>
              <div className="upcoming-foot"><CalendarDays size={15} /> {t("year")} <strong>{selectedYear}</strong></div>
            </aside>
          </section>
        ) : (
          <section className="empty-year">
            <CalendarDays size={26} />
            <h1>{t("noCollection").replace("{year}", String(selectedYear))}</h1>
            <p>{t("noCollectionDetail")}</p>
            <button type="button" className="manage-button empty-manage" onClick={openManager}><Plus size={17} /> {t("manage")}</button>
          </section>
        )}

        <section className="details-layout">
          <div className="rhythm-section">
            <div className="lower-heading"><span className="small-mark"><CalendarDays size={16} /></span><div><h2>{t("scheduleAtGlance")}</h2><p>{t("rhythmDescription")}</p></div></div>
            <div className="bin-legend">
              {(["recycling", "organics", "garbage"] as const).map((bin) => (
                <div className="legend-item" key={bin}>
                  <BinIllustration bin={bin} small language={language} />
                  <div><span className={`legend-indicator indicator-${bin}`} /><strong>{t(binColorName[bin])}</strong><small>{t(binTranslation[bin])}</small></div>
                </div>
              ))}
            </div>
          </div>
          <aside className="reminder-card">
            <div className="reminder-icon"><Clock3 size={18} /></div>
            <div><h2>{t("setOutTitle")}</h2><p>{t("curbTip")}</p></div>
          </aside>
        </section>

        <div className="source-row">
          <p>{t("sourceNote")}</p>
          <a href="https://blainville.ca/storage/app/media/Services/Environnement%20et%20voirie/Collectes/calendrier_collectes_2027.pdf" target="_blank" rel="noreferrer">{t("officialCalendar")} <ExternalLink size={14} /></a>
        </div>
      </main>

      <footer className="site-footer"><span className="footer-mark"><Recycle size={17} /></span><span>{t("footer")}</span><span className="footer-divider" /> <span>BinWise · {selectedYear}</span></footer>

      {managerOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setManagerOpen(false); }}>
          <section className="schedule-modal" role="dialog" aria-modal="true" aria-labelledby="manager-title">
            <div className="modal-head"><div><div className="eyebrow">BINWISE · {t("year")}</div><h2 id="manager-title">{t("editorTitle")}</h2></div><button type="button" className="close-button" aria-label={t("close")} onClick={() => setManagerOpen(false)}><X size={20} /></button></div>
            <p className="modal-intro">{t("editorIntro")}</p>
            <form onSubmit={saveSchedule} className="schedule-form">
              <label className="field-label">{t("editorYear")}
                <select value={draft.year} onChange={(event) => setDraftYear(Number(event.target.value))}>
                  {[...new Set([...Array.from({ length: 14 }, (_, index) => 2027 + index), ...schedules.map((item) => item.year)])].sort((a, b) => a - b).map((year) => <option value={year} key={year}>{year}{schedules.some((item) => item.year === year) ? ` · ${language === "fr" ? "enregistré" : "saved"}` : ""}</option>)}
                </select>
              </label>
              <label className="field-label">{t("organicPickup")}
                <select value={draft.organicWeekday} onChange={(event) => { const weekday = Number(event.target.value); const date = new Date(Date.UTC(draft.year, 0, 1)); while (date.getUTCDay() !== weekday) date.setUTCDate(date.getUTCDate() + 1); setDraft({ ...draft, organicWeekday: weekday, organicFirstDate: date.toISOString().slice(0, 10) }); }}>
                  {weekdays.map((day) => <option value={day} key={day}>{weekdayName(day, language, t)}</option>)}
                </select>
              </label>
              <SectorFields sector="north" draft={draft} setDraft={setDraft} language={language} t={t} />
              <SectorFields sector="south" draft={draft} setDraft={setDraft} language={language} t={t} />
              <p className="form-note"><Clock3 size={15} /> {t("portability")}</p>
              {notice && <p className={`form-notice ${notice === t("saveError") || notice === t("importError") ? "error" : ""}`} role="status">{notice}</p>}
              <button type="submit" className="save-button"><Check size={17} /> {t("saveSchedule")}</button>
            </form>
            <div className="modal-tools">
              <button type="button" className="tool-button" onClick={exportSchedules}><Download size={16} /> {t("export")}</button>
              <label className="tool-button file-tool"><Upload size={16} /> {t("import")}<input type="file" accept="application/json,.json" onChange={importSchedules} /></label>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function SectorFields({
  sector,
  draft,
  setDraft,
  language,
  t,
}: {
  sector: Sector;
  draft: AnnualSchedule;
  setDraft: (value: AnnualSchedule) => void;
  language: Language;
  t: (key: TranslationKey) => string;
}) {
  const sectorSchedule = draft.sectorSchedules[sector];
  const title = sector === "north" ? t("northPickup") : t("southPickup");
  const weekdaysBySector = sector === "north" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5];
  function update(patch: Partial<typeof sectorSchedule>) {
    setDraft({ ...draft, sectorSchedules: { ...draft.sectorSchedules, [sector]: { ...sectorSchedule, ...patch } } });
  }
  return (
    <fieldset className="sector-fields">
      <legend>{title}</legend>
      <label className="field-label">{t("collectionDay")}
        <select value={sectorSchedule.weekday} onChange={(event) => {
          const weekday = Number(event.target.value);
          const date = new Date(Date.UTC(draft.year, 0, 1));
          while (date.getUTCDay() !== weekday) date.setUTCDate(date.getUTCDate() + 1);
          update({ weekday, firstDate: date.toISOString().slice(0, 10) });
        }}>
          {weekdaysBySector.map((day) => <option value={day} key={day}>{weekdayName(day, language, t)}</option>)}
        </select>
      </label>
      <label className="field-label">{t("firstDate")}
        <input type="date" value={sectorSchedule.firstDate} onChange={(event) => update({ firstDate: event.target.value })} required />
      </label>
      <label className="field-label">{t("firstBin")}
        <select value={sectorSchedule.firstBin} onChange={(event) => update({ firstBin: event.target.value as "garbage" | "recycling" })}>
          <option value="garbage">{t("greyBin")}</option><option value="recycling">{t("blueBin")}</option>
        </select>
      </label>
    </fieldset>
  );
}
