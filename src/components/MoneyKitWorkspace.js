"use client";
import Journey from "./Journey";
import {SEO_TOOLS} from "@/lib/seo";
import HomeFinanceCard from "./HomeFinanceCard";
import {ALL_EXTENDED_TOOLS,HOME_DEFAULTS,calculateHomeTool} from "@/lib/home-tools";
import { GuidanceContext } from "./ui";
import Reports from "./Reports";

import { approvedIcons } from "@/lib/approved-icons";

import { useCallback, useMemo, useState, useEffect, useRef, useId } from "react";
import {
  BUDGET_BASELINES,
  calculate503020,
  calculateEmergencyFund,
  calculateMoveIn,
  calculateSavingsGoal,
  calculateSurplus,
  summarizeExpenses,
} from "@/lib/budget";
import {
  NATIONAL_AVERAGES,
  calculateAutoLoan,
  calculateCreditCard,
  calculateMortgage,
} from "@/lib/finance";
import { duration, money } from "@/lib/format";
import {
  DEFAULT_PRESET_ID,
  MODULES,
  MODULE_BY_ID,
  WORKSPACE_PRESETS,
  applyPresetToWorkspace,
  detectPresetState,
  toggleWorkspaceModule,
} from "@/lib/presets";
import AutoLoanCard from "./AutoLoanCard";
import CreditCardCard from "./CreditCardCard";
import MortgageCard from "./MortgageCard";
import Budget503020Card from "./budget/Budget503020Card";
import EmergencyFundCard from "./budget/EmergencyFundCard";
import ExpenseLogCard from "./budget/ExpenseLogCard";
import RentCard from "./budget/RentCard";
import SavingsGoalCard from "./budget/SavingsGoalCard";
import SurplusCard from "./budget/SurplusCard";
import { useBaselineState } from "./budget/kit";

const D = NATIONAL_AVERAGES;
const B = BUDGET_BASELINES;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const NAV_VIEWS = [
  { id: "home", label: "Home" },
  { id: "hub", label: "Calculators" },
  { id: "journey", label: "Journey" },
  { id: "reports", label: "Reports" },
];

const glyphs = {home:"M3 10l9-7 9 7v11H3z M9 21v-8h6v8",calculator:"M5 2h14v20H5z M8 6h8 M8 11h2 M14 11h2 M8 16h2 M14 16h2",route:"M4 4h2v2H4z M18 18h2v2h-2z M6 5h9a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h9",report:"M5 2h10l4 4v16H5z M14 2v5h5 M8 17v-4 M12 17V9 M16 17v-6",hub:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",bundles:"M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",workspace:"M3 4h18v16H3z M3 10h18 M11 10v10",focus:"M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5",all:"M5 2h14v20H5z M8 6h8 M8 11h2 M14 11h2 M8 16h2 M14 16h2",settings:"M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5 5l3 3 M16 16l3 3 M5 19l3-3 M16 8l3-3 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",mortgage:"M3 10l9-7 9 7v11H3z M9 21v-8h6v8",auto:"M3 10l2-6h14l2 6v8H3z M3 12h18 M6 18v3 M18 18v3",credit:"M2 5h20v14H2z M2 10h20 M6 15h5",insurance:"M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z M8 12l3 3 5-6",rent:"M8 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 12l9 9 M17 17l3-3",expenses:"M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h8 M8 16h5",surplus:"M2 5h20v15H2z M22 11h-6v5h6",budget:"M12 3a9 9 0 1 0 9 9h-9z",emergency:"M2 12a10 10 0 0 1 20 0z M12 12v7a3 3 0 0 0 6 0",savings:"M3 13c0-6 5-8 10-8l4-2v4l3 4h2v5h-3l-2 4h-3v-3H8v3H5v-5z"};
const bundleIcons = {cashflow:"surplus",renter:"rent",homebuyer:"mortgage",debt:"credit"};
function Cue({id}) {return approvedIcons[id]?<img src={approvedIcons[id]} alt="" aria-hidden="true" width="64" height="64" className="sf-tool-art"/>:<svg aria-hidden="true" viewBox="0 0 24 24" className="sf-cue" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[id] || glyphs.bundles}/></svg>}
function Logo({animated=false}){const uid=useId();return <svg aria-hidden="true" viewBox="0 0 100 100" className={"sf-logo mk-wallet-logo "+(animated?"mk-wallet-animated":"")}><defs><linearGradient id={uid+"wallet"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#13bcb1"/><stop offset=".55" stopColor="#087e83"/><stop offset="1" stopColor="#144d70"/></linearGradient><linearGradient id={uid+"coin"} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff2a0"/><stop offset=".48" stopColor="#ffc73e"/><stop offset="1" stopColor="#d98a12"/></linearGradient><linearGradient id={uid+"orbit"}><stop stopColor="#159ebc"/><stop offset=".5" stopColor="#46f5d0"/><stop offset="1" stopColor="#a9ffe3"/></linearGradient></defs><ellipse cx="50" cy="79" rx="31" ry="6" fill="#072d3a" opacity=".2"/><rect x="25" y="31" width="49" height="34" rx="7" fill="#386cb5" stroke="#71d8ff" strokeWidth="1.5" transform="rotate(-13 25 31)"/><rect x="22" y="37" width="54" height="29" rx="6" fill="#80b9c8" stroke="#c5f9ff" strokeWidth="1.4" transform="rotate(-4 22 37)"/><g className="mk-wallet-coin"><circle cx="53" cy="30" r="18" fill={"url(#"+uid+"coin)"} stroke="#ffe894" strokeWidth="2"/><circle cx="53" cy="30" r="14" fill="none" stroke="#fff2b4" strokeWidth="1.3"/><path d="M53 19v22m6-16c-3-5-13-4-12 2 1 4 12 2 12 7 0 6-10 7-13 2" fill="none" stroke="#fffbe5" strokeWidth="3.3" strokeLinecap="round"/></g><rect x="17" y="43" width="65" height="36" rx="10" fill={"url(#"+uid+"wallet)"} stroke="#4de4ce" strokeWidth="1.5"/><rect x="21" y="47" width="57" height="28" rx="7" fill="none" stroke="#84e5d1" strokeDasharray="3 3" opacity=".55"/><rect x="65" y="55" width="23" height="16" rx="6" fill="#119c97" stroke="#66e6d1" strokeWidth="1.4"/><circle cx="76" cy="63" r="4.8" fill={"url(#"+uid+"coin)"}/><path d="M13 67C-1 93 77 94 93 56" fill="none" stroke={"url(#"+uid+"orbit)"} strokeWidth="3.2" strokeLinecap="round" className="mk-wallet-orbit"/><g className="mk-wallet-spark" stroke="#ffd46a" strokeWidth="2.4" strokeLinecap="round"><path d="M73 13l3-6m4 12 6-3m-4 11h6"/></g></svg>}
function CombinedSnapshot({ items, onSelectModule }) {
  const total = items.reduce((acc, i) => acc + i.value, 0);
  const safeTotal = total || 1;
  return (
    <section aria-labelledby="snapshot-title" className="card rise p-5 sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Combined snapshot</p>
          <h2 id="snapshot-title" className="sr-only">
            Combined monthly outlay
          </h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span
              key={Math.round(total)}
              className="tick num text-[2.75rem] leading-none font-semibold tracking-[-0.04em] sm:text-[3.25rem]"
            >
              {money(total)}
            </span>
            <span className="text-sm font-medium text-muted">/mo</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            <span className="num font-medium text-ink-2">{money(total * 12)}</span> a year across core debt &amp; protection
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 lg:min-w-[560px]">
          {items.map((i) => (
            <li key={i.label}>
              <button
                type="button"
                id={`snapshot-${i.target}`}
                onClick={() => onSelectModule(i.target)}
                className="group block w-full rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex items-center gap-2 text-xs text-muted transition-colors group-hover:text-ink">
                  <span className="size-2 rounded-[3px]" style={{ background: i.color }} />
                  {i.label}
                  <svg
                    aria-hidden
                    viewBox="0 0 12 12"
                    className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 9 9 3M4.5 3H9v4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="num mt-1 block text-lg font-semibold text-ink">{money(i.value)}</span>
                <span className="num block text-[0.6875rem] text-muted">{((i.value / safeTotal) * 100).toFixed(0)}% of total</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="mt-6 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-2"
        role="img"
        aria-label="Share of monthly outlay by category"
      >
        {items
          .filter((i) => i.value > 0)
          .map((i) => (
            <div
              key={i.label}
              className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-500 ease-out"
              style={{ width: `${(i.value / safeTotal) * 100}%`, minWidth: 4, background: i.color }}
            />
          ))}
      </div>
    </section>
  );
}

export default function MoneyKitWorkspace({initialModule}) {
  /* ---------------------------------------------------------------- */
  /* Persistent calculator state (shared across Hub, Workspace, Focus) */
  /* ---------------------------------------------------------------- */
  const [homeTools,setHomeTools]=useState(HOME_DEFAULTS);
  const homeResults=useMemo(()=>Object.fromEntries(Object.entries(homeTools).map(([id,v])=>[id,calculateHomeTool(id,v)])),[homeTools]);
  const [mortgage, setMortgage] = useState(D.mortgage);
  const [auto, setAuto] = useState(D.auto);
  const [card, setCard] = useState(D.creditCard);

  const rent = useBaselineState(B.rent);
  const expenses = useBaselineState(B.expenses);
  const surplus = useBaselineState(B.surplus);
  const budget = useBaselineState(B.budget);
  const emergency = useBaselineState(B.emergency);
  const savings = useBaselineState(B.savings);

  const [syncExpenses, setSyncExpenses] = useState(true);
  const [syncIncome, setSyncIncome] = useState(true);
  const [syncEssentials, setSyncEssentials] = useState(false);
  const [surplusPeriod, setSurplusPeriod] = useState("monthly");

  /* ---------------------------------------------------------------- */
  /* Navigation & Custom Dashboard Builder ("My Workspace") state     */
  /* ---------------------------------------------------------------- */
  const initialPreset = WORKSPACE_PRESETS.find((p) => p.id === DEFAULT_PRESET_ID);
  const [view, setView] = useState(initialModule&&MODULE_BY_ID[initialModule]?"focus":"home");
  const [homeSignal,setHomeSignal]=useState(0);
  const goHome=()=>{setHomeSignal(n=>n+1);setView("home")};
  const [activeModules, setActiveModules] = useState(() => [...initialPreset.modules]);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [focusedModule, setFocusedModule] = useState(initialModule&&MODULE_BY_ID[initialModule]?initialModule:"mortgage");

  const [theme, setTheme] = useState("auto");
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [search, setSearch] = useState("");
  const mainRef = useRef(null);
  const previousView = useRef(view);
  useEffect(() => { if (previousView.current !== view) { mainRef.current?.focus(); previousView.current = view; } }, [view]);
  useEffect(() => { const root = document.documentElement; root.dataset.sfTheme = theme; root.dataset.sfText = largeText ? "large" : "normal"; root.dataset.sfContrast = highContrast ? "high" : "normal"; root.dataset.sfMotion = reduceMotion ? "reduce" : "auto"; }, [theme, largeText, highContrast, reduceMotion]);
  const presetState = useMemo(() => detectPresetState(activeModules), [activeModules]);

  const handleLoadPreset = useCallback((presetId) => {
    setActiveModules(applyPresetToWorkspace(presetId).activeIds);
    setView("workspace");
  }, []);

  const handleToggleModule = useCallback((moduleId) => {
    setActiveModules((curr) => toggleWorkspaceModule(curr, moduleId));
  }, []);

  const handleClearAll = useCallback(() => {
    setActiveModules([]);
  }, []);

  const openInFocus = useCallback((moduleId) => {
    setFocusedModule(moduleId);
    setView("focus");
  }, []);

  /* ---------------------------------------------------------------- */
  /* Derived live metrics (used by cards + Home Hub live readouts)    */
  /* ---------------------------------------------------------------- */
  const mortgageResult = useMemo(() => calculateMortgage(mortgage), [mortgage]);
  const autoResult = useMemo(() => calculateAutoLoan(auto), [auto]);
  const cardResult = useMemo(() => calculateCreditCard(card), [card]);

  const loggedExpenses = useMemo(() => summarizeExpenses(expenses.values.items).total, [expenses.values.items]);
  const essentialTotal = rent.values.rent + loggedExpenses;

  const rentResult = useMemo(() => calculateMoveIn(rent.values), [rent.values]);
  const surplusResult = useMemo(
    () =>
      calculateSurplus({
        monthlyIncome: surplus.values.incomeMonthly,
        monthlyExpenses: syncExpenses ? loggedExpenses : surplus.values.manualExpenses,
      }),
    [surplus.values, syncExpenses, loggedExpenses]
  );
  const budgetResult = useMemo(
    () => calculate503020(syncIncome ? surplus.values.incomeMonthly : budget.values.income),
    [syncIncome, surplus.values.incomeMonthly, budget.values.income]
  );
  const emergencyResult = useMemo(
    () =>
      calculateEmergencyFund({
        ...emergency.values,
        essentials: syncEssentials ? essentialTotal : emergency.values.essentials,
      }),
    [emergency.values, syncEssentials, essentialTotal]
  );
  const savingsResult = useMemo(() => calculateSavingsGoal(savings.values), [savings.values]);

  const liveReadouts = useMemo(
    () => ({
      ...Object.fromEntries(Object.entries(homeResults).map(([id,r])=>[id,r.rows[0].unit==="$"?money(r.rows[0].value):r.rows[0].value+" "+r.rows[0].unit])),
      mortgage: `${money(mortgageResult.totalMonthly)}/mo`,
      auto: `${money(autoResult.monthlyPayment)}/mo`,
      credit: card.balance <= 0 ? "Paid off" : duration(cardResult.plan.months),
      rent: `${money(rentResult.moveIn)} move-in`,
      expenses: `${money(loggedExpenses)}/mo`,
      surplus: `${surplusResult.monthly >= 0 ? "+" : "-"}${money(Math.abs(surplusResult.monthly))}/mo`,
      budget: `${money(budgetResult.needs)} / ${money(budgetResult.wants)} / ${money(budgetResult.savings)}`,
      emergency: `${money(emergencyResult.target)} (${emergency.values.coverageMonths} mo)`,
      savings: `${savingsResult.progress.toFixed(0)}% of ${money(savingsResult.target)}`,
    }),
    [
      homeResults,
      mortgageResult.totalMonthly,
      autoResult.monthlyPayment,
      card.balance,
      cardResult.plan.months,
      rentResult.moveIn,
      loggedExpenses,
      surplusResult.monthly,
      budgetResult.needs,
      budgetResult.wants,
      budgetResult.savings,
      emergencyResult.target,
      emergency.values.coverageMonths,
      savingsResult.progress,
      savingsResult.target,
    ]
  );

  const cardMonthly = card.balance > 0 ? Math.min(card.monthlyPayment, card.balance * (1 + card.apr / 1200)) : 0;
  const snapshot = [
    { label: "Mortgage", value: mortgageResult.totalMonthly, color: "var(--c1)", target: "mortgage" },
    { label: "Auto loan", value: autoResult.monthlyPayment, color: "var(--c2)", target: "auto" },
    { label: "Credit card", value: cardMonthly, color: "var(--c3)", target: "credit" },
  ];

  /* ---------------------------------------------------------------- */
  /* Single-source card renderer (identical props across all views)   */
  /* ---------------------------------------------------------------- */
  const renderOriginalModuleCard = (id, index = 0) => {
    const style = { animationDelay: `${Math.min(index * 55, 280)}ms` };
    switch (id) {
      case "mortgage":
        return (
          <MortgageCard
            key="mortgage"
            values={mortgage}
            onChange={setMortgage}
            onReset={() => setMortgage(D.mortgage)}
            isDefault={same(mortgage, D.mortgage)}
            result={mortgageResult}
            style={style}
          />
        );
      case "auto":
        return (
          <AutoLoanCard
            key="auto"
            values={auto}
            onChange={setAuto}
            onReset={() => setAuto(D.auto)}
            isDefault={same(auto, D.auto)}
            result={autoResult}
            style={style}
          />
        );
      case "credit":
        return (
          <CreditCardCard
            key="credit"
            values={card}
            onChange={setCard}
            onReset={() => setCard(D.creditCard)}
            isDefault={same(card, D.creditCard)}
            result={cardResult}
            style={style}
          />
        );
      case "rent":
        return (
          <RentCard
            key="rent"
            values={rent.values}
            mode={rent.mode}
            onModeChange={rent.setMode}
            onUpdate={rent.update}
            style={style}
          />
        );
      case "expenses":
        return (
          <ExpenseLogCard
            key="expenses"
            values={expenses.values}
            mode={expenses.mode}
            onModeChange={expenses.setMode}
            onUpdate={expenses.update}
            style={style}
          />
        );
      case "surplus":
        return (
          <SurplusCard
            key="surplus"
            values={surplus.values}
            mode={surplus.mode}
            onModeChange={surplus.setMode}
            onUpdate={surplus.update}
            loggedExpenses={loggedExpenses}
            syncExpenses={syncExpenses}
            onSyncExpensesChange={setSyncExpenses}
            period={surplusPeriod}
            onPeriodChange={setSurplusPeriod}
            style={style}
          />
        );
      case "budget":
        return (
          <Budget503020Card
            key="budget"
            values={budget.values}
            mode={budget.mode}
            onModeChange={budget.setMode}
            onUpdate={budget.update}
            syncedIncome={surplus.values.incomeMonthly}
            syncIncome={syncIncome}
            onSyncIncomeChange={setSyncIncome}
            style={style}
          />
        );
      case "emergency":
        return (
          <EmergencyFundCard
            key="emergency"
            values={emergency.values}
            mode={emergency.mode}
            onModeChange={emergency.setMode}
            onUpdate={emergency.update}
            syncedEssentials={essentialTotal}
            syncEssentials={syncEssentials}
            onSyncEssentialsChange={setSyncEssentials}
            style={style}
          />
        );
      case "savings":
        return (
          <SavingsGoalCard
            key="savings"
            values={savings.values}
            mode={savings.mode}
            onModeChange={savings.setMode}
            onUpdate={savings.update}
            style={style}
          />
        );
      default:
        return null;
    }
  };

  const renderModuleCard = (id,index=0) => {
    if(ALL_EXTENDED_TOOLS[id])return <HomeFinanceCard key={id} id={id} values={homeTools[id]} onChange={v=>setHomeTools(old=>({...old,[id]:v}))}/>;
    const records={
      mortgage:[mortgage,mortgageResult],auto:[auto,autoResult],credit:[card,cardResult],
      rent:[rent.values,rentResult],expenses:[expenses.values,summarizeExpenses(expenses.values.items)],
      surplus:[surplus.values,surplusResult],budget:[budget.values,budgetResult],
      emergency:[emergency.values,emergencyResult],savings:[savings.values,savingsResult]
    };
    if(!records[id])return null;
    const [values,result]=records[id];
    const context={income:surplus.mode==="custom"?surplus.values.incomeMonthly:null,syncExpenses,essentials:syncEssentials?essentialTotal:emergency.values.essentials,period:surplusPeriod};
    return <GuidanceContext.Provider key={id} value={{id,values,result,context,setIncome:n=>surplus.update({incomeMonthly:n})}}>{renderOriginalModuleCard(id,index)}</GuidanceContext.Provider>;
  };

  const focusIndex = Math.max(0, MODULES.findIndex((m) => m.id === focusedModule));
  const prevFocus = MODULES[(focusIndex - 1 + MODULES.length) % MODULES.length];
  const nextFocus = MODULES[(focusIndex + 1) % MODULES.length];

  return (
    <div className="sf-app">
      <a href="#sf-main" className="sf-skip">Skip to main content</a>
      {/* -------------------------------------------------------------- */}
      {/* Top header & view navigation                                   */}
      {/* -------------------------------------------------------------- */}
      <header className="mk-site-header flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="mk-header-brand flex items-center justify-between gap-3">
          <button
            type="button"
            id="home-link"
            onClick={goHome}
            className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="MoneyKit Home"
          >
            <Logo animated />
            <span className="sf-wordmark">Money<span>Kit</span></span>
          </button>
          
        </div>

        <nav
          aria-label="Main navigation"
          className="sf-nav flex flex-wrap items-center gap-1 rounded-xl bg-surface-2 p-1"
        >
          {NAV_VIEWS.map((item) => {
            const active = view === item.id || (item.id==="hub"&&["all","focus"].includes(view));
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                type="button"
                onClick={() => item.id==="home"?goHome():setView(item.id)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-[0.6rem] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-surface text-ink shadow-[0_1px_2px_hsl(165_20%_10%/0.08),0_0_0_1px_var(--line)]"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Cue id={item.id==="home"?"home":item.id==="hub"?"calculator":item.id==="journey"?"route":item.id==="reports"?"report":item.id}/><span>{item.label}</span>
                {item.id === "workspace" && (
                  <span
                    className={`num inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[0.6875rem] leading-none ${
                      active ? "bg-accent text-accent-ink" : "bg-surface text-ink-2"
                    }`}
                  >
                    {activeModules.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sf-theme-switch" role="group" aria-label="Color theme">
          {[["light","Light","M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10"],["dark","Dark","M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"],["auto","Auto","M3 4h18v13H3z M8 21h8 M12 17v4"]].map(([value,label,path])=><button key={value} type="button" aria-pressed={theme===value} onClick={()=>setTheme(value)} title={value==="auto"?"Follow device appearance":label+" theme"}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg><span>{label}</span></button>)}
        </div>

      </header>

      <main id="sf-main" ref={mainRef} tabIndex={-1} className="pt-8 pb-16">
        {view === "reports" && <Reports modules={MODULES} activeModules={activeModules} focusedModule={focusedModule} records={Object.fromEntries(Object.entries({...Object.fromEntries(Object.keys(ALL_EXTENDED_TOOLS).map(id=>[id,[homeTools[id],homeResults[id]]])),mortgage:[mortgage,mortgageResult],auto:[auto,autoResult],credit:[card,cardResult],rent:[rent.values,rentResult],expenses:[expenses.values,summarizeExpenses(expenses.values.items)],surplus:[{...surplus.values,syncExpenses},surplusResult],budget:[{...budget.values,syncIncome},budgetResult],emergency:[{...emergency.values,syncEssentials},emergencyResult],savings:[savings.values,savingsResult]}).map(([id,[inputs,results]])=>[id,{inputs,results,summary:liveReadouts[id]}]))}/>}
        {view === "settings" && <section aria-labelledby="settings-heading" className="space-y-5"><h1 id="settings-heading" className="text-3xl font-semibold">Accessibility settings</h1><div className="card sf-settings p-6 space-y-4"><label><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/> Larger text</label><label><input type="checkbox" checked={highContrast} onChange={e=>setHighContrast(e.target.checked)}/> Enhanced contrast</label><label><input type="checkbox" checked={reduceMotion} onChange={e=>setReduceMotion(e.target.checked)}/> Reduce motion</label><p className="text-muted">System reduced-motion preferences are always respected.</p></div></section>}
        {view === "bundles" && <section aria-labelledby="bundles-heading" className="space-y-5"><h1 id="bundles-heading" className="text-3xl font-semibold">Financial bundles</h1><p>Choose a goal to load connected calculators. Your inputs are retained.</p><div className="grid gap-4 sm:grid-cols-2">{WORKSPACE_PRESETS.map(p=><button key={p.id} className="card sf-bundle p-6 text-left" onClick={()=>handleLoadPreset(p.id)}><Cue id={bundleIcons[p.id]}/><h2 className="text-lg font-semibold">{p.title}</h2><p className="text-muted">{p.subtitle}</p><p>{p.modules.length} connected tools →</p></button>)}<button className="card sf-bundle p-6 text-left" onClick={()=>{setActiveModules([]);setCustomizerOpen(true);setView("workspace")}}><Cue id="bundles"/><h2 className="text-lg font-semibold">Build your own</h2><p>Choose any calculators</p></button></div></section>}
        {/* ============================================================ */}
        {/* VIEW 1: MY WORKSPACE (Custom Dashboard Builder + Presets)    */}
        {/* ============================================================ */}
        {view === "workspace" && (
          <section aria-labelledby="workspace-heading" className="space-y-6">
            <div className="rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">My Workspace · Custom Dashboard Builder</p>
                <h1
                  id="workspace-heading"
                  className="mt-1.5 text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-[2.25rem]"
                >
                  Build the view for the decision in front of you.
                </h1>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-ink-2">
                  Load a curated scenario pack in one click or mix and match individual modules. Every number you enter stays intact when switching presets or views.
                </p>
              </div>

              {/* Active preset / Custom Mix indicator badge */}
              <div className="flex shrink-0 items-center gap-2">
                <span
                  id="workspace-active-status"
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium shadow-[inset_0_0_0_1px_var(--line)] ${
                    presetState.kind === "custom"
                      ? "bg-accent-soft text-ink"
                      : presetState.kind === "empty"
                        ? "bg-surface-2 text-muted"
                        : "bg-surface text-ink"
                  }`}
                >
                  <span
                    className={`size-2 rounded-full ${
                      presetState.kind === "empty" ? "bg-line-strong" : "bg-accent"
                    }`}
                  />
                  <span>{presetState.label}</span>
                  <span className="num text-muted">· {activeModules.length}</span>
                </span>
              </div>
            </div>

            {/* Quick-Load Preset Bar alongside + Customize Modules & Clear All */}
            <div className="card p-4 sm:p-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                {/* Preset Pills */}
                <div
                  role="group"
                  aria-label="Quick-Load Workspace Presets"
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="eyebrow mr-1">Bundles:</span>
                  {WORKSPACE_PRESETS.map((preset) => {
                    const active = presetState.kind === "preset" && presetState.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        id={`preset-${preset.id}`}
                        type="button"
                        aria-pressed={active}
                        title={`${preset.subtitle}`}
                        onClick={() => handleLoadPreset(preset.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all active:scale-[0.98] ${
                          active
                            ? "bg-ink text-bg shadow-[0_4px_14px_-4px_hsl(165_25%_10%/0.35)]"
                            : "bg-surface-2 text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:bg-surface hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--line-strong)]"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            active ? "bg-accent" : "bg-line-strong"
                          }`}
                        />
                        <Cue id={bundleIcons[preset.id]}/><span>{preset.title}</span>
                      </button>
                    );
                  })}

                  {presetState.kind === "custom" && (
                    <span
                      id="preset-pill-custom-mix"
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--accent)]"
                    >
                      <span className="size-1.5 rounded-full bg-accent" />
                      Custom Mix
                    </span>
                  )}
                </div>

                {/* Actions: + Customize Modules & Clear All */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    id="workspace-customize-btn"
                    type="button"
                    aria-expanded={customizerOpen}
                    aria-controls="workspace-customizer-tray"
                    onClick={() => setCustomizerOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                      customizerOpen
                        ? "bg-accent text-accent-ink"
                        : "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-surface-2"
                    }`}
                  >
                    <span>
                      {customizerOpen
                        ? "Done Customizing"
                        : presetState.kind === "custom"
                          ? "Custom Mix · + Customize Modules"
                          : "+ Customize Modules"}
                    </span>
                  </button>

                  <button
                    id="workspace-clear-btn"
                    type="button"
                    onClick={handleClearAll}
                    disabled={activeModules.length === 0}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-warn-soft hover:text-warn disabled:pointer-events-none disabled:opacity-40"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Active Scenario Subtitle + Active Module Chips */}
              <div className="mt-3.5 flex flex-col gap-2.5 border-t border-line pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">
                  {presetState.kind === "preset" ? (
                    <>
                      <span className="font-medium text-ink-2">
                        {WORKSPACE_PRESETS.find((p) => p.id === presetState.presetId)?.subtitle}
                      </span>
                      {" — "}
                      <span>Your entered numbers persist when switching presets.</span>
                    </>
                  ) : presetState.kind === "custom" ? (
                    <span>
                      <strong className="font-medium text-ink-2">Custom Mix</strong> — {activeModules.length}{" "}
                      {activeModules.length === 1 ? "module" : "modules"} active. Pick any preset above to switch scenarios without losing data.
                    </span>
                  ) : (
                    <span>Blank canvas — select a preset pill above or open + Customize Modules.</span>
                  )}
                </p>

                {activeModules.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeModules.map((mId) => {
                      const mod = MODULE_BY_ID[mId];
                      if (!mod) return null;
                      return (
                        <span
                          key={mId}
                          className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pr-1 pl-2.5 text-[0.6875rem] text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"
                        >
                          <button
                            type="button"
                            onClick={() => openInFocus(mId)}
                            title={`Open ${mod.title} in Focus Mode`}
                            className="hover:text-ink hover:underline"
                          >
                            {mod.title}
                          </button>
                          <button
                            id={`remove-chip-${mId}`}
                            type="button"
                            onClick={() => handleToggleModule(mId)}
                            aria-label={`Remove ${mod.title} from workspace`}
                            title="Remove from workspace"
                            className="flex size-4 items-center justify-center rounded-full text-muted transition-colors hover:bg-warn-soft hover:text-warn"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Expandable Module Picker Tray (+ Customize Modules) */}
              {customizerOpen && (
                <div
                  id="workspace-customizer-tray"
                  className="mt-4 border-t border-line pt-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink-2">
                      Add or remove calculators ({activeModules.length} of {MODULES.length} active)
                    </p>
                    <button
                      id="workspace-select-all-btn"
                      type="button"
                      onClick={() => setActiveModules(MODULES.map((m) => m.id))}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Select all 10 modules
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    {MODULES.map((m) => {
                      const selected = activeModules.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          id={`toggle-module-${m.id}`}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleToggleModule(m.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-all ${
                            selected
                              ? "bg-accent-soft font-medium text-ink shadow-[inset_0_0_0_1px_var(--accent)]"
                              : "bg-surface-2/60 text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:bg-surface hover:text-ink"
                          }`}
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-mono text-[0.6875rem] text-muted">{m.code}</span>{" "}
                            <span>{m.title}</span>
                          </span>
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded text-[0.6875rem] ${
                              selected ? "bg-accent text-accent-ink" : "bg-surface text-muted shadow-[inset_0_0_0_1px_var(--line)]"
                            }`}
                          >
                            {selected ? "✓" : "+"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {customizerOpen && activeModules.length > 0 && <section className="card p-5 space-y-3" aria-label="Arrange calculators"><h2 className="font-semibold">Arrange your tools</h2>{activeModules.map((id,index)=><div key={id} className="flex flex-wrap items-center justify-between gap-2"><span>{MODULE_BY_ID[id].title}</span><div className="flex gap-2">{[-1,1].map(delta=><button key={delta} type="button" disabled={index+delta<0 || index+delta>=activeModules.length} aria-label={`${delta<0?"Move up":"Move down"} ${MODULE_BY_ID[id].title}`} className="rounded-lg border border-line px-3" onClick={()=>setActiveModules(current=>{const next=[...current];[next[index],next[index+delta]]=[next[index+delta],next[index]];return next})}>{delta<0?"↑ Up":"↓ Down"}</button>)}</div></div>)}</section>}
            {/* Active Workspace Grid OR Blank Canvas Empty State */}
            {activeModules.length === 0 ? (
              <div
                id="workspace-empty-state"
                className="card rise flex flex-col items-center justify-center px-6 py-14 text-center"
              >
                <p className="eyebrow">Blank Canvas</p>
                <h2 className="mt-2 text-lg font-semibold text-ink">Your workspace is clear.</h2>
                <p className="mt-1.5 max-w-[44ch] text-sm text-muted">
                  Pick one of the scenario presets above or choose individual calculators to build your own dashboard. Any numbers you entered earlier are still saved.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    id="empty-open-customizer"
                    type="button"
                    onClick={() => setCustomizerOpen(true)}
                    className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-bg transition-opacity hover:opacity-90"
                  >
                    + Customize Modules
                  </button>
                  <button
                    id="empty-load-default"
                    type="button"
                    onClick={() => handleLoadPreset(DEFAULT_PRESET_ID)}
                    className="rounded-full bg-surface-2 px-4 py-2 text-xs font-medium text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-surface"
                  >
                    Load Monthly Cash Flow Pack
                  </button>
                </div>
              </div>
            ) : (
              <div
                id="workspace-cards-grid"
                className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${
                  activeModules.length === 3 ? "2xl:grid-cols-3" : ""
                }`}
              >
                {activeModules.map((id, idx) => renderModuleCard(id, idx))}
              </div>
            )}
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 2: HOME HUB                                             */}
        {/* ============================================================ */}
        <div hidden={view!=="journey"&&view!=="home"}><Journey homeSignal={homeSignal} readouts={liveReadouts} onExplore={openInFocus} onDirectory={()=>setView("all")} onWorkspace={()=>setView("workspace")} onApply={({ids,patches})=>{setActiveModules(ids);setHomeTools(old=>Object.fromEntries(Object.entries(old).map(([id,v])=>[id,{...v,...patches[id]}])));if(patches.mortgage)setMortgage(v=>({...v,...patches.mortgage}));if(patches.auto)setAuto(v=>({...v,...patches.auto}));if(patches.credit)setCard(v=>({...v,...patches.credit}));if(patches.rent)rent.update(patches.rent);if(patches.surplus){surplus.update(patches.surplus);if(Object.hasOwn(patches.surplus,"manualExpenses"))setSyncExpenses(false);if(Object.hasOwn(patches.surplus,"incomeMonthly"))setSurplusPeriod("monthly");}if(patches.budget)budget.update(patches.budget);if(patches.emergency){emergency.update(patches.emergency);if(Object.hasOwn(patches.emergency,"essentials"))setSyncEssentials(false);}if(patches.savings)savings.update(patches.savings);if(patches.expenseInsurance){expenses.update(base=>({items:base.items.some(x=>x.id==="insurance")?base.items.map(x=>x.id==="insurance"?{...x,amount:patches.expenseInsurance.amount,frequency:"monthly"}:x):[...base.items,{id:"insurance",name:"Insurance premiums",amount:patches.expenseInsurance.amount,frequency:"monthly"}]}));}}}/></div>
        {view === "hub" && (
          <section aria-labelledby="hub-heading" className="space-y-10">
            <div className="rise">
              <p className="eyebrow">Home Hub</p>
              <h1
                id="hub-heading"
                className="mt-1.5 max-w-[20ch] text-[2.25rem] leading-[1.06] font-semibold tracking-[-0.035em] text-balance sm:text-5xl"
              >
                Plan. Calculate. Achieve.
              </h1>
              <p className="mt-3 max-w-[58ch] text-[0.9375rem] leading-relaxed text-ink-2 sm:text-base">
                Explore sixteen financial tools, compare your options and build a plan that fits your life.
              </p>
            </div>

            <section aria-label="Monthly financial summary" className="sf-hero card p-6 space-y-3"><p>Monthly available balance</p><p className="num text-4xl font-semibold">{money(surplusResult.monthly)}</p><p className="font-semibold">{surplusResult.monthly > 0 ? "Budget surplus" : surplusResult.monthly < 0 ? "Budget deficit" : "Balanced budget"}</p><div className="grid gap-3 sm:grid-cols-3"><div>Income <strong className="block">{money(surplusResult.income)}</strong></div><div>Expenses <strong className="block">{money(surplusResult.expenses)}</strong></div><div>Savings rate <strong className="block">{surplusResult.savingsRate}%</strong></div></div></section>
            {/* Scenario Pack Launcher */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Financial bundles</h2>
                <button
                  type="button"
                  onClick={() => setView("workspace")}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Open My Workspace →
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {WORKSPACE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    id={`hub-preset-${preset.id}`}
                    type="button"
                    onClick={() => handleLoadPreset(preset.id)}
                    className="card flex flex-col justify-between p-5 text-left transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <Cue id={bundleIcons[preset.id]}/><p className="eyebrow">{preset.modules.length} connected tools</p>
                      <h3 className="mt-1.5 text-[0.9375rem] font-semibold text-ink">{preset.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{preset.subtitle}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent">
                      Load in My Workspace →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <label className="sf-search flex flex-col gap-2">Find a calculator<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search calculators"/></label>
            {/* All 10 Modules Directory with live state readouts */}
            {["Loans & Financing", "Home Equity & Financing", "Auto Financing & Ownership", "Renting & Housing", "Credit Cards & Debt", "Cash Flow, Budgeting & Goals"].map((groupName) => (
              <div key={groupName} className="space-y-3">
                <h2 className="text-sm font-semibold text-ink">{groupName}</h2>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {MODULES.filter((m) => m.group === groupName && `${m.title} ${m.summary}`.toLowerCase().includes(search.toLowerCase())).map((m) => {
                    const inWorkspace = activeModules.includes(m.id);
                    return (
                      <div key={m.id} className="card flex flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <Cue id={m.id}/>
                            <span className="num rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]">
                              {liveReadouts[m.id]}
                            </span>
                          </div>
                          <h3 className="mt-2 text-[0.9375rem] font-semibold text-ink">{m.title}</h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted">{m.summary}</p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                          <button
                            id={`hub-focus-${m.id}`}
                            type="button"
                            onClick={() => openInFocus(m.id)}
                            className="text-xs font-semibold text-ink hover:text-accent"
                          >
                            Focus Mode →
                          </button>
                          <button
                            id={`hub-pin-${m.id}`}
                            type="button"
                            onClick={() => handleToggleModule(m.id)}
                            className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-medium transition-colors ${
                              inWorkspace
                                ? "bg-accent-soft text-ink"
                                : "bg-surface-2 text-muted hover:text-ink"
                            }`}
                          >
                            {inWorkspace ? "✓ In Workspace" : "+ Workspace"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 3: FOCUS MODE (Single-calculator deep dive)             */}
        {/* ============================================================ */}
        {view === "focus" && (
          <section aria-labelledby="focus-heading" className="mx-auto max-w-[720px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Focus Mode · {MODULE_BY_ID[focusedModule]?.code} of 10</p>
                <h1 id="focus-heading" className="mt-1 text-xl font-semibold tracking-[-0.02em] text-ink">
                  {MODULE_BY_ID[focusedModule]?.title}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="focus-prev"
                  type="button"
                  onClick={() => setFocusedModule(prevFocus.id)}
                  className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink"
                >
                  ← Prev
                </button>
                <div className="field-box relative !h-8 w-[11.5rem]">
                  <select
                    id="focus-select"
                    aria-label="Choose calculator to focus"
                    value={focusedModule}
                    onChange={(e) => setFocusedModule(e.target.value)}
                    className="pr-5 !text-xs font-medium"
                  >
                    {MODULES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} · {m.title}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden
                    viewBox="0 0 12 12"
                    className="pointer-events-none absolute right-2.5 size-3 text-muted"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <button
                  id="focus-next"
                  type="button"
                  onClick={() => setFocusedModule(nextFocus.id)}
                  className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink"
                >
                  Next →
                </button>
              </div>
            </div>

            {renderModuleCard(focusedModule, 0)}

            <div className="flex items-center justify-between text-xs text-muted">
              <button
                type="button"
                onClick={() => setView("hub")}
                className="font-medium text-ink-2 hover:text-ink"
              >
                ← Back to calculators
              </button>
              <button
                id="focus-toggle-workspace"
                type="button"
                onClick={() => {
                  if (!activeModules.includes(focusedModule)) {
                    handleToggleModule(focusedModule);
                  }
                  setView("workspace");
                }}
                className="font-medium text-accent hover:underline"
              >
                {activeModules.includes(focusedModule)
                  ? "View in My Workspace →"
                  : "+ Pin & Open in My Workspace →"}
              </button>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 4: ALL CALCULATORS (Complete 9-card overview)          */}
        {/* ============================================================ */}
        {view === "all" && (
          <section aria-labelledby="all-heading" className="space-y-6">
            <div className="rise">
              <p className="eyebrow">Complete Suite · All 36 Calculators</p>
              <h1
                id="all-heading"
                className="mt-1.5 text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[2.25rem]"
              >
                Every obligation, budget and goal in one view.
              </h1>
            </div>

            <CombinedSnapshot items={snapshot} onSelectModule={openInFocus} />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {["mortgage", "auto", "credit",...Object.keys(ALL_EXTENDED_TOOLS)].map((id, i) => renderModuleCard(id, i))}
            </div>

            <div className="mt-14 border-t border-line pt-12">
              <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow">Cash flow, budgeting &amp; savings</p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
                    Plan what comes in and where it goes.
                  </h2>
                </div>
                <p className="max-w-[44ch] text-xs leading-relaxed text-muted">
                  Each card toggles between 2026 U.S. national averages and your own numbers without losing edits.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {["rent", "expenses", "surplus", "budget", "emergency", "savings"].map((id, i) =>
                  renderModuleCard(id, i)
                )}
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="mk-site-footer"><div className="mk-footer-brand"><Logo/><strong>MoneyKit</strong><span>Plan better. Live better.</span></div><nav aria-label="Footer navigation"><button onClick={()=>setView("workspace")}>Workspace</button><button onClick={()=>setView("bundles")}>Bundles</button><button onClick={()=>setView("all")}>All tools</button><button onClick={()=>setView("settings")}>Settings</button></nav><p>© MoneyKit · Educational estimates, not financial advice.</p></footer>
    </div>
  );
}
