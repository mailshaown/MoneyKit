export const FORMULAS={
  "mortgage": "Monthly principal and interest uses P × r / (1 − (1+r)^−n), with r equal to the annual rate divided by 12 and n the number of months. Add entered monthly housing extras. At zero interest use P/n.",
  "equity": "Equity = property value minus secured debt. Equity percentage = equity divided by property value × 100. Illustrative borrowing capacity = max(0, value × selected combined loan-to-value limit − debt).",
  "equityloan": "Use fixed-rate amortization: payment = principal × monthly rate / (1 − (1+monthly rate)^−months). Interest = total payments minus principal.",
  "heloc": "Interest-only payment = drawn balance × annual rate / 12. Repayment payments use fixed-rate amortization at each selected rate; actual variable rates can change.",
  "affordability": "The principal-and-interest budget is the smaller of gross income × housing ratio and gross income × debt ratio minus other debt, less housing extras, floored at zero. Convert that budget to loan principal and add down payment.",
  "refinance": "Calculate both scheduled monthly payments using amortization. Remaining cost difference = old scheduled payments minus new scheduled payments and upfront fees. Break-even = fees divided by positive monthly savings.",
  "extra": "Simulate monthly interest and principal with and without additional principal, up to 600 months. Compare interest and payoff duration.",
  "sale": "Net proceeds = sale price − secured debt payoff − percentage selling expenses − other costs.",
  "auto": "Monthly payment uses fixed-rate amortization on the amount financed; total interest = scheduled payments minus amount financed. Taxes and fees must be included in financed amount if applicable.",
  "carafford": "Loan capacity = monthly payment budget divided by payment on one dollar of principal. Estimated price = (capacity + down payment) / (1 + sales tax rate).",
  "carlease": "Purchase net cost = down payment + payments during comparison + remaining payoff − resale value. Lease cost = upfront cost + monthly lease payments + other fees.",
  "autorefi": "Compare amortized payments and remaining totals including upfront fees. Simple break-even divides fees by positive monthly savings.",
  "autoextra": "Simulate the existing monthly payment plus extra principal, comparing modeled interest and payoff time against the scheduled loan.",
  "carcost": "Monthly cash cost = loan or lease payment + insurance + fuel + maintenance + other monthly costs. Multiply by 12 for annual cash cost; include annual charges as monthly equivalents.",
  "tradeequity": "Trade equity = trade-in offer minus payoff. Replacement financing = replacement price minus down payment minus trade equity, floored at zero.",
  "cashfinance": "Financed cost = down payment plus scheduled loan payments. Compare with all-in cash price; excludes returns on retained cash.",
  "credit": "Each month add balance × APR / 12, then subtract the payment. Stop at payoff, insufficient payment to cover interest, or 600 months. No new charges.",
  "cardinterest": "Approximate cycle interest = balance × APR / 365 × cycle days, with APR as a decimal. Actual average daily balances may differ.",
  "cardminimum": "Compare fixed payments with a modeled minimum of the greater of $25 or 1% of principal plus interest, capped at outstanding amount. Actual issuer rules differ.",
  "transfer": "Transfer fee = balance × fee percentage. Remaining promotional balance = max(0, balance + fee − payment × months). Assumes zero promotional interest.",
  "utilization": "Utilization = balance / credit limit × 100. Undefined for zero limit. Target reduction = max(0, balance − limit × target share).",
  "consolidation": "Compare two amortized schedules on the same debt amount, accounting for upfront fees and positive monthly savings.",
  "purchasecredit": "Use fixed-rate amortization on the purchase amount and payoff term. Total cost = payment × months.",
  "debtcompare": "Apply monthly interest and required minimum payments to both balances, then allocate remaining budget to smallest balance (snowball) or highest APR (avalanche). Model up to 600 months.",
  "expenses": "Sum all entered monthly expense categories and multiply by 12 for annual costs.",
  "surplus": "Remaining cash flow = take-home income minus all entered monthly expenses and savings contributions.",
  "budget": "Allocate take-home income 50% to needs, 30% to wants and 20% to savings and debt repayment. This is a flexible guideline.",
  "emergency": "Target = essential monthly expenses × months of coverage. Remaining need = max(0, target − current savings). Time = remaining need / monthly contribution, rounded up.",
  "savings": "Remaining need = max(0, target − saved amount). Months = remaining need / monthly contribution, rounded up; excludes investment returns.",
  "rent": "Upfront cash = monthly rent × (1 + security deposit multiplier). Annual rent = monthly rent × 12.",
  "rentafford": "Rent budget = max(0, min(income × selected housing share, income − other expenses − savings) − utilities and insurance).",
  "rentbuy": "Sum annual rent with entered escalation. Ownership net cost includes down payment, closing costs, payments and monthly costs less modeled net sale proceeds. Excludes opportunity costs and tax benefits.",
  "rentincrease": "Each year multiply prior rent by (1 + annual increase rate). Cumulative rent = 12 × sum of annual monthly rents.",
  "movein": "Add first rent, deposit, last rent if required, fees, moving and utility setup. Refundable deposits are cash needs, not necessarily costs.",
  "rentsplit": "Equal share = (rent + utilities) / people; proportional share = shared cost × agreed percentage.",
  "rentbudget": "Remaining balance = take-home income minus rent, utilities, insurance, other expenses and savings."
};
export const TRUST={
  "about": {
    "title": "About Payoff Toolbox",
    "description": "Learn what Payoff Toolbox is and how it helps people understand financial decisions.",
    "paragraphs": [
      "Payoff Toolbox is a free financial education and calculation website. Its purpose is to help people understand costs, compare options and ask better questions before committing to financial products.",
      "Payoff Toolbox is not a lender, broker or financial adviser. Calculations are illustrative models, not offers or approvals."
    ]
  },
  "methodology": {
    "title": "Calculation Methodology",
    "description": "Understand Payoff Toolbox formulas, assumptions and model limitations.",
    "paragraphs": [
      "Calculations use values entered by the user. Blank fields are not treated as confirmed zero amounts; enter zero explicitly for costs that do not apply.",
      "Fixed-rate payment models assume regular monthly payments and constant rates. The annual rate is divided by twelve; fees and insurance are included only where the model explicitly requests them. Actual lender calculations may differ.",
      "Debt simulations use monthly interest and a maximum 600-month horizon. A payment that cannot reduce the balance may not achieve payoff. Savings projections assume constant contributions and exclude investment returns unless stated.",
      "Individual calculator pages provide their specific formula and a worked example separate from user inputs. These models have not been independently certified or professionally reviewed."
    ]
  },
  "editorial": {
    "title": "Editorial Standards",
    "description": "Payoff Toolbox's approach to transparent financial education and references.",
    "paragraphs": [
      "Payoff Toolbox aims to explain financial concepts in plain language, distinguish examples from personal inputs and identify important assumptions. References point readers to authoritative consumer education resources such as the Consumer Financial Protection Bureau.",
      "Content is educational and is not represented as independently reviewed by a licensed financial professional. Verify terms with the relevant lender or qualified professional."
    ]
  },
  "privacy": {
    "title": "Privacy Policy",
    "description": "How Payoff Toolbox handles calculator inputs and website access.",
    "paragraphs": [
      "Calculator inputs on the interactive Payoff Toolbox pages are processed in the browser and held in memory for the current page session. Payoff Toolbox does not require an account or send calculator inputs to a server. Refreshing or leaving the page may clear entries.",
      "The website is hosted on GitHub Pages; the hosting provider may process ordinary connection information. External educational links are subject to their own privacy policies. Printed or saved reports remain under your control."
    ]
  },
  "disclaimer": {
    "title": "Financial Disclaimer",
    "description": "Understand the limitations of Payoff Toolbox financial estimates.",
    "paragraphs": [
      "Payoff Toolbox provides educational estimates, not individualized financial, legal or tax advice. Results depend on the accuracy of your inputs and the assumptions described on each calculator page.",
      "Actual rates, fees, eligibility, credit terms, taxes and future costs can vary. Review official documents and consult an appropriate qualified professional before making commitments."
    ]
  }
};
export const GUIDES={
  "home-equity": {
    "title": "How to Calculate Home Equity",
    "description": "Understand home equity, secured debt and borrowing capacity.",
    "paragraphs": [
      "Home equity is the estimated market value of a property minus the outstanding balances of loans secured by it. For example, a $400,000 home with $250,000 in secured debt has $150,000 in equity, or 37.5% of its value.",
      "Equity is not the same as borrowing capacity. A lender may impose a combined loan-to-value limit and additional credit or income requirements. Home-secured borrowing can put the property at risk."
    ],
    "tools": [
      "equity",
      "equityloan",
      "heloc"
    ],
    "source": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-loan-en-106/"
  },
  "mortgage-amortization": {
    "title": "How Mortgage Amortization Works",
    "description": "Understand principal, interest and loan repayment over time.",
    "paragraphs": [
      "A fixed-rate loan payment includes interest on the remaining principal and a portion that repays principal. Early in repayment, interest generally makes up a larger share of the payment.",
      "Extra principal payments may reduce future interest, but check the lender's payment allocation and prepayment terms. Compare total cost, not only the monthly payment."
    ],
    "tools": [
      "mortgage",
      "extra",
      "refinance"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "car-loan-interest": {
    "title": "How Car Loan Interest Works",
    "description": "Compare car payment, loan term and total borrowing costs.",
    "paragraphs": [
      "A fixed-rate auto loan spreads principal and interest over scheduled payments. Extending a loan can reduce the monthly payment while increasing total interest at the same positive rate.",
      "Consider insurance, fuel, maintenance, taxes and fees in addition to the loan payment. The amount financed may differ from the vehicle's advertised price."
    ],
    "tools": [
      "auto",
      "autoextra",
      "carcost"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "credit-card-interest": {
    "title": "How Credit Card Interest Is Calculated",
    "description": "Learn about APR, daily balances and repayment costs.",
    "paragraphs": [
      "Credit card APR is an annual rate; actual interest may be calculated using daily balances and billing-cycle rules. A simple daily estimate divides annual APR by 365 and multiplies by the interest-bearing balance and days.",
      "Paying only a modeled minimum can extend repayment. Actual minimum payment rules and grace periods vary by issuer."
    ],
    "tools": [
      "credit",
      "cardinterest",
      "cardminimum"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "debt-payoff": {
    "title": "Debt Snowball vs. Debt Avalanche",
    "description": "Compare two debt repayment approaches.",
    "paragraphs": [
      "The snowball method targets the smallest outstanding balance after required payments. The avalanche method targets the highest interest rate.",
      "With the same budget, highest-rate-first allocation generally reduces interest under standard assumptions. Actual outcomes depend on rates, fees, minimum payments and consistent payments."
    ],
    "tools": [
      "debtcompare",
      "consolidation",
      "credit"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "emergency-fund": {
    "title": "How to Calculate an Emergency Fund",
    "description": "Estimate emergency reserves and savings progress.",
    "paragraphs": [
      "An emergency fund can help cover unexpected essential expenses. Multiply essential monthly expenses by a chosen number of months to estimate a target.",
      "For example, $2,000 of essential monthly expenses multiplied by three months is $6,000. The appropriate reserve depends on income stability, household needs and other resources."
    ],
    "tools": [
      "emergency",
      "savings"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "budget-rule": {
    "title": "Understanding the 50/30/20 Budget Rule",
    "description": "Learn a flexible allocation for monthly take-home income.",
    "paragraphs": [
      "The guideline allocates 50% of take-home income to needs, 30% to wants and 20% to savings and debt repayment. For $4,000 of take-home income, those amounts are $2,000, $1,200 and $800.",
      "This is not a requirement. Housing costs, medical needs, debt obligations and income variability may make other allocations more practical."
    ],
    "tools": [
      "budget",
      "surplus",
      "expenses"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  },
  "rent-or-buy": {
    "title": "Renting vs. Buying a Home",
    "description": "Understand the financial assumptions in a housing comparison.",
    "paragraphs": [
      "Compare costs over the same period. Renting may include deposits, utilities and increases; owning may include down payment, interest, taxes, insurance, maintenance, closing and selling costs.",
      "A model that assumes a sale at the end depends heavily on uncertain property values and sale expenses. Consider nonfinancial factors and the value of retained cash as well."
    ],
    "tools": [
      "rentbuy",
      "rentafford",
      "affordability"
    ],
    "source": "https://www.consumerfinance.gov/consumer-tools/"
  }
};

export const CATEGORIES={
"home-equity":{title:"Home and Equity Calculators",description:"Estimate housing payments, equity, refinancing and sale proceeds.",tools:["mortgage","equity","equityloan","heloc","affordability","refinance","extra","sale"]},
"auto-financing":{title:"Auto Financing Calculators",description:"Compare vehicle payments, affordability, leasing and ownership costs.",tools:["auto","carafford","carlease","autorefi","autoextra","carcost","tradeequity","cashfinance"]},
"credit-debt":{title:"Credit Card and Debt Calculators",description:"Explore debt payoff, interest, credit utilization and consolidation.",tools:["credit","cardinterest","cardminimum","transfer","utilization","consolidation","purchasecredit","debtcompare"]},
"renting":{title:"Renting and Housing Calculators",description:"Estimate rental affordability, move-in costs, shared rent and future costs.",tools:["rent","rentafford","rentbuy","rentincrease","movein","rentsplit","rentbudget"]},
"budget":{title:"Budget and Cash Flow Calculators",description:"Understand monthly income, expenses and spending allocations.",tools:["expenses","surplus","budget"]},
"savings":{title:"Savings and Emergency Fund Calculators",description:"Plan savings contributions and emergency reserves.",tools:["savings","emergency"]}
};
export const GLOSSARY={Principal:"The amount borrowed or still owed, excluding future interest.",APR:"Annual percentage rate; depending on the product, it can include certain fees as well as interest.",Equity:"Asset value minus debt secured by that asset.",Amortization:"Repayment of debt through scheduled payments of principal and interest.",HELOC:"A revolving home equity line of credit secured by a home.",DTI:"Debt-to-income ratio: monthly debt payments divided by gross monthly income.",Utilization:"Revolving credit balance divided by the credit limit.",CashFlow:"Income minus expenses over a specified period."};
Object.assign(GUIDES,{
"refinance-break-even":{title:"How to Calculate Mortgage Refinance Break-Even",description:"Compare closing costs, payment savings and remaining loan terms.",paragraphs:["If refinancing costs $4,000 upfront and reduces monthly principal and interest by $200, the simple break-even is 20 months. This ignores investment returns and changes to other costs.","Compare remaining total payments, not merely the monthly payment. A longer replacement term can increase lifetime interest even when the new rate is lower. If savings are zero or negative, simple payment break-even is not applicable."],tools:["refinance","mortgage","extra"],source:"https://www.consumerfinance.gov/consumer-tools/mortgages/"},
"negative-trade-equity":{title:"Understanding Negative Trade-In Equity",description:"Calculate how an outstanding car loan affects a replacement vehicle.",paragraphs:["Subtract your existing loan payoff from the trade-in offer. A $15,000 offer and $19,000 payoff leave negative equity of $4,000. If rolled into a $25,000 replacement purchase with no down payment, the amount financed starts at $29,000 before taxes and fees.","Rolling negative equity into new debt increases the balance and interest exposure. Ask the lender for a current payoff quote and compare the written purchase and financing terms separately."],tools:["tradeequity","auto","cashfinance"],source:"https://www.consumerfinance.gov/consumer-tools/auto-loans/"},
"balance-transfer":{title:"How Balance Transfer Fees and Promotional Rates Work",description:"Estimate payments needed before a promotional credit card rate ends.",paragraphs:["A $5,000 balance transferred with a 3% fee becomes $5,150 if the fee is added to the balance. A zero-interest promotion lasting 15 months would require approximately $343.34 each month to clear that balance.","Check the exact promotion expiration, fees and post-promotion APR. New purchases, late payments and issuer rules may change the result."],tools:["transfer","cardinterest","credit"],source:"https://www.consumerfinance.gov/consumer-tools/credit-cards/"},
"rent-increases":{title:"How Annual Rent Increases Affect Your Budget",description:"Calculate compounded rent increases and total rental payments.",paragraphs:["A monthly rent of $1,500 with a 5% increase at each annual renewal becomes $1,575 in year two and $1,653.75 in year three. Total rent across three years is $56,745.","This assumes annual compounding and excludes deposits, utilities and fees. Actual increases depend on lease terms and applicable rules."],tools:["rentincrease","rentbudget","rentafford"],source:"https://www.consumerfinance.gov/consumer-tools/"},
"heloc-payments":{title:"Understanding HELOC Interest-Only and Repayment Payments",description:"Compare drawn balances, rate changes and repayment costs.",paragraphs:["For a $30,000 draw at an 8% annual rate, an illustrative interest-only monthly payment is $200. At 10% it becomes $250. These amounts do not repay principal.","During repayment, the required payment may include principal. Variable rates, fees and lender-specific terms can change costs. Home-secured borrowing puts the property at risk."],tools:["heloc","equityloan","equity"],source:"https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/"},
"move-in-budget":{title:"How to Budget for Apartment Move-In Costs",description:"Plan upfront rent, deposits, fees and moving expenses.",paragraphs:["A $1,600 first month's rent, $1,600 deposit, $150 application fees and $450 moving expense total $3,800 upfront. Add any required last month's rent and utility deposits.","Separate refundable deposits from nonrefundable fees. Check your lease and maintain a reserve for the first month's ordinary living expenses."],tools:["movein","rent","rentbudget"],source:"https://www.consumerfinance.gov/consumer-tools/"}
});
