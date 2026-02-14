import React, { useState } from "react";
import { Download, BarChart3 } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";

const CRITERIA = [
  {
    name: "Ease of Navigation",
    questions: [
      "Quick access to each detail?",
      "Immediately understand how to switch sections?",
      "Minimal and intuitive clicks/taps?",
      "Clear visual indicator of active section?",
    ],
  },
  {
    name: "Clarity of Information",
    questions: [
      "Well-organized and easy to read?",
      "Avoids clutter or overwhelming user?",
      "Clear labels and headings?",
      "Can compare multiple sections when needed?",
    ],
  },
  {
    name: "User Experience",
    questions: [
      "Smooth and responsive feel?",
      "Fluid animations?",
      "Consistent across desktop and mobile?",
      "Easy to return to overview without losing context?",
    ],
  },
  {
    name: "Accessibility",
    questions: [
      "Keyboard navigation works?",
      "ARIA roles applied correctly?",
      "Good contrast and readability?",
    ],
  },
  {
    name: "Performance",
    questions: [
      "Data loads quickly when switching?",
      "No lag or unnecessary reload?",
      "Scales well with larger datasets?",
    ],
  },
  {
    name: "Consistency with Dashboard",
    questions: [
      "Matches overall dashboard style?",
      "Integrates seamlessly with other components?",
      "Feels like part of the same system?",
    ],
  },
];

const WEIGHT_OPTIONS = [
  { label: "1x (Normal)", value: 1 },
  { label: "2x (Important)", value: 2 },
  { label: "3x (Critical)", value: 3 },
];

const FREQUENCY_OPTIONS = ["Occasional", "Frequent", "Constant"];
const EXPERTISE_OPTIONS = ["Novice", "Mixed", "Expert"];

function weightedScore(scores, weights) {
  let sum = 0;
  let totalWeight = 0;
  for (let i = 0; i < scores.length; i++) {
    sum += (scores[i] || 0) * (weights[i] || 1);
    totalWeight += (weights[i] || 1);
  }
  return totalWeight ? ((sum / (totalWeight * 5)) * 100).toFixed(1) : "0.0";
}

export default function App() {
  // Context
  const [primaryTask, setPrimaryTask] = useState("");
  const [frequency, setFrequency] = useState(FREQUENCY_OPTIONS[0]);
  const [expertise, setExpertise] = useState(EXPERTISE_OPTIONS[0]);

  // Weights
  const [weights, setWeights] = useState(Array(CRITERIA.length).fill(1));

  // Scores & Notes
  const [tabbedScores, setTabbedScores] = useState(Array(CRITERIA.length).fill(null));
  const [accordionScores, setAccordionScores] = useState(Array(CRITERIA.length).fill(null));
  const [tabbedNotes, setTabbedNotes] = useState(Array(CRITERIA.length).fill(""));
  const [accordionNotes, setAccordionNotes] = useState(Array(CRITERIA.length).fill(""));

  // Deal Breakers
  const [tabbedDeal, setTabbedDeal] = useState("");
  const [accordionDeal, setAccordionDeal] = useState("");

  // Export
  function handleExport() {
    const data = {
      context: {
        primaryTask,
        frequency,
        expertise,
      },
      weights,
      tabbed: {
        scores: tabbedScores,
        notes: tabbedNotes,
        dealBreakers: tabbedDeal,
        weightedScore: weightedScore(tabbedScores, weights),
      },
      accordion: {
        scores: accordionScores,
        notes: accordionNotes,
        dealBreakers: accordionDeal,
        weightedScore: weightedScore(accordionScores, weights),
      },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "drilldown_comparison_results.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-2 md:px-0 flex flex-col items-center">
      {/* Header */}
      <div className="bg-white shadow rounded-xl w-full max-w-3xl p-6 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-1">Drill-Down Panel Comparison Tool</h1>
        <p className="text-gray-600">Evaluate tabbed vs. accordion layouts for your dashboard</p>
      </div>

      {/* Use Case Context */}
      <div className="bg-white shadow rounded-xl w-full max-w-3xl p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Primary User Task</label>
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="e.g., Investigate fraud alerts"
            value={primaryTask}
            onChange={e => setPrimaryTask(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Frequency of Use</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={frequency}
            onChange={e => setFrequency(e.target.value)}
          >
            {FREQUENCY_OPTIONS.map(opt => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">User Expertise</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={expertise}
            onChange={e => setExpertise(e.target.value)}
          >
            {EXPERTISE_OPTIONS.map(opt => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Priority Weights */}
      <div className="bg-white shadow rounded-xl w-full max-w-3xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Set Priority Weights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CRITERIA.map((c, i) => (
            <div key={c.name} className="flex flex-col">
              <span className="font-medium mb-1">{c.name}</span>
              <select
                className="border rounded px-2 py-1"
                value={weights[i]}
                onChange={e => {
                  const w = [...weights];
                  w[i] = Number(e.target.value);
                  setWeights(w);
                }}
              >
                {WEIGHT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Score Summary Cards */}
      <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-6 flex flex-col items-center text-white bg-gradient-to-br from-blue-500 to-blue-600 shadow relative">
          <BarChart3 className="absolute top-4 right-4 w-7 h-7 opacity-30" />
          <div className="text-5xl font-bold mb-2">{weightedScore(tabbedScores, weights)}%</div>
          <div className="font-semibold">Tabbed Layout</div>
        </div>
        <div className="rounded-xl p-6 flex flex-col items-center text-white bg-gradient-to-br from-purple-500 to-purple-600 shadow relative">
          <BarChart3 className="absolute top-4 right-4 w-7 h-7 opacity-30" />
          <div className="text-5xl font-bold mb-2">{weightedScore(accordionScores, weights)}%</div>
          <div className="font-semibold">Accordion Layout</div>
        </div>
      </div>

      {/* Evaluation Criteria */}
      <div className="w-full max-w-3xl flex flex-col gap-6 mb-6">
        {CRITERIA.map((c, i) => (
          <div key={c.name} className="bg-white shadow rounded-xl p-4">
            <div className="flex items-center mb-2">
              <span className="font-bold mr-2">{i + 1}. {c.name}</span>
              {weights[i] > 1 && (
                <span className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${weights[i] === 2 ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                  {weights[i]}x weight
                </span>
              )}
            </div>
            <ul className="mb-3 ml-4 list-disc text-gray-600 text-sm">
              {c.questions.map(q => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tabbed Panel */}
              <div className="border-2 border-blue-400 bg-blue-50 rounded-lg p-3 flex flex-col">
                <div className="font-semibold text-blue-700 mb-2">Tabbed</div>
                <div className="flex gap-2 mb-2">
                  {[1,2,3,4,5].map(val => (
                    <button
                      key={val}
                      className={`w-9 h-9 rounded-full font-bold transition transform ${tabbedScores[i] === val ? "bg-blue-500 text-white shadow scale-110" : "bg-gray-200 text-gray-700"}`}
                      onClick={() => {
                        const s = [...tabbedScores];
                        s[i] = val;
                        setTabbedScores(s);
                      }}
                    >{val}</button>
                  ))}
                </div>
                <textarea
                  className="rounded border px-2 py-1 text-sm"
                  rows={3}
                  placeholder="Notes, observations, issues…"
                  value={tabbedNotes[i]}
                  onChange={e => {
                    const n = [...tabbedNotes];
                    n[i] = e.target.value;
                    setTabbedNotes(n);
                  }}
                />
              </div>
              {/* Accordion Panel */}
              <div className="border-2 border-purple-400 bg-purple-50 rounded-lg p-3 flex flex-col">
                <div className="font-semibold text-purple-700 mb-2">Accordion</div>
                <div className="flex gap-2 mb-2">
                  {[1,2,3,4,5].map(val => (
                    <button
                      key={val}
                      className={`w-9 h-9 rounded-full font-bold transition transform ${accordionScores[i] === val ? "bg-purple-500 text-white shadow scale-110" : "bg-gray-200 text-gray-700"}`}
                      onClick={() => {
                        const s = [...accordionScores];
                        s[i] = val;
                        setAccordionScores(s);
                      }}
                    >{val}</button>
                  ))}
                </div>
                <textarea
                  className="rounded border px-2 py-1 text-sm"
                  rows={3}
                  placeholder="Notes, observations, issues…"
                  value={accordionNotes[i]}
                  onChange={e => {
                    const n = [...accordionNotes];
                    n[i] = e.target.value;
                    setAccordionNotes(n);
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Deal Breakers */}
      <div className="bg-white shadow rounded-xl w-full max-w-3xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Deal Breakers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-blue-700 font-semibold mb-1">Tabbed Layout</label>
            <textarea
              className="w-full border-blue-400 bg-blue-50 rounded px-2 py-1 text-sm"
              rows={3}
              placeholder="e.g., Can’t compare sections side-by-side…"
              value={tabbedDeal}
              onChange={e => setTabbedDeal(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-purple-700 font-semibold mb-1">Accordion Layout</label>
            <textarea
              className="w-full border-purple-400 bg-purple-50 rounded px-2 py-1 text-sm"
              rows={3}
              placeholder="e.g., Can’t compare sections side-by-side…"
              value={accordionDeal}
              onChange={e => setAccordionDeal(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center mb-10">
        <button
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-lg shadow text-lg transition"
          onClick={handleExport}
        >
          <Download className="w-5 h-5" /> Export Results
        </button>
      </div>
      <Analytics />
    </div>
  );
}
