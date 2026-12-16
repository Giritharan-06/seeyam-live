import type { InterviewQuestionData } from "./mock-data";

export const resumeFormats = [
  { slug: "fresher-resume", title: "Fresher résumé", category: "Entry level", description: "Lead with education, coursework, internships and projects when applying for your first role." },
  { slug: "data-analyst-resume", title: "Data analyst résumé", category: "Data Analytics", description: "Show how you used SQL, Excel, Python or Power BI to answer a business question." },
  { slug: "digital-marketing-resume", title: "Digital marketing résumé", category: "Digital Marketing", description: "Showcase campaign planning, SEO work, measurement and the results you can explain." },
  { slug: "full-stack-resume", title: "Full-stack developer résumé", category: "Development", description: "Summarise your application, stack, API and deployment choices with links to your work." },
  { slug: "cloud-devops-resume", title: "Cloud and DevOps résumé", category: "Cloud & DevOps", description: "Explain what you automated, deployed or monitored and how you checked it worked." },
] as const;

const questions = [
  ["SQL", "How would you return the most recent order for each customer, including ties?", "Use ROW_NUMBER partitioned by customer and ordered by order date plus a unique tie-breaker if you need exactly one row. Use DENSE_RANK on the date alone and keep rank 1 if every equally recent order should appear."],
  ["SQL", "Why can a LEFT JOIN increase the number of rows in your report?", "The right table can contain more than one match per left-side key. Check the grain and count duplicate keys on both sides. Aggregate or deduplicate to the required grain before joining, and reconcile totals afterward."],
  ["SQL", "How would you calculate a seven-day rolling average when some days have no orders?", "Aggregate to one row per date, join to a calendar containing missing dates, and decide whether missing orders mean zero or unavailable data. Apply a window over the current row and six preceding rows only after creating the daily series."],
  ["Power BI", "Why use a star schema in a Power BI semantic model?", "Store transactions at a consistent grain in fact tables and descriptive attributes in dimensions such as date and product. Clear one-to-many relationships simplify filtering and make totals easier to verify."],
  ["Power BI", "A DAX measure shows the right value by region but the grand total looks wrong. How would you debug it?", "A total evaluates the measure in the total filter context. Check whether the business metric calls for a ratio of totals or a sum of region-level results, then build the measure at that grain and compare it with a small hand-checked example."],
  ["Power BI", "How would you verify row-level security before sharing a sales report?", "Define a role that filters the relevant dimension and verify the relationship path to the fact table. Test as users with different roles and with a user who should see no data. Check workspace roles separately because elevated roles can bypass row-level security."],
  ["Python", "How would you check that a pandas merge preserves the intended grain?", "Profile duplicates and null keys first. Use the merge validation option to assert the relationship, inspect matched and unmatched records with the indicator, and compare row counts and totals before and after the join."],
  ["Excel", "How would you make a monthly sales workbook repeatable without manual copy and paste?", "Load source files with Power Query, set data types, handle errors explicitly, and refresh a table or PivotTable for reporting. Keep the source files separate and reconcile totals for each refresh."],
  ["Data Analytics", "Stakeholders report lower revenue after a dashboard refresh. What would you investigate?", "Confirm the time range, time zone, revenue definition and refund treatment. Compare with the source system, check ingestion freshness and join cardinality, and isolate the first stage where the totals diverge."],
  ["Digital Marketing", "What is the difference between a GA4 event, a key event and a Google Ads conversion?", "A GA4 event records an interaction. Mark a business-important event as a key event in GA4. Create or import a conversion in Google Ads when the action is needed for ads measurement or bidding. Check the counting method and avoid tracking the same action through overlapping setups."],
  ["Digital Marketing", "Conversions differ between GA4 and Google Ads. What would you check first?", "Align the exact event, window, time zone and counting method. Compare the attribution rules and whether reporting uses the click date or the date of the conversion. Verify the implementation before treating a discrepancy as a campaign issue."],
  ["Digital Marketing", "How would you measure a lead-generation campaign beyond cost per lead?", "Agree on the definition of a qualified lead, use consistent campaign tagging, and connect enquiries to CRM outcomes. Compare cost per qualified lead and qualified-to-enrolled rate alongside volume and acquisition cost."],
  ["SEO", "A course page is live but missing from Google. What would you investigate?", "Use URL Inspection to check discovery, index status and the selected canonical. Verify the HTTP response, robots directives, internal links and sitemap. Then assess whether the page provides distinct, helpful content before requesting a recrawl."],
  ["SEO", "How would you target Chennai and learners elsewhere in Tamil Nadu on one site?", "Use a Chennai course page for the physical campus and link to accurate campus details. Explain live online availability for other cities where relevant. Group similar search intents and create a separate page only when you can offer substantial, distinct content."],
  ["Digital Marketing", "How would you test whether a new landing page improves lead quality?", "Randomly assign comparable traffic to both versions, define the primary metric and lead-quality criteria in advance, and monitor key guardrails. Keep the test running for the planned sample size and report uncertainty alongside the outcome."],
  ["Digital Marketing", "A Meta Ads campaign has high engagement and few qualified leads. What would you change first?", "Verify tracking and look for drop-off from click to application. Compare the offer and audience with actual lead quality in the CRM. Test one change at a time, such as aligning the landing-page promise or introducing a qualifying question."],
] as const;

export const latestInterviewQuestions: InterviewQuestionData[] = questions.map(([category, question, answer], index) => ({
  id: `practice-dec-2026-${index + 1}`,
  courseId: "",
  category,
  question,
  answer,
  order: index,
  createdAt: "2026-12-16",
}));
