import React, { useState } from "react";
import { Download, BarChart3, RotateCcw } from "lucide-react";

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
  return totalWeight ? ((sum / (totalWeight * 5)) * 100) : 0;
}

function getWinner(tabbed, accordion) {
  if (tabbed > accordion) return "Tabbed";
  if (accordion > tabbed) return "Accordion";
  return null;
}

function getTodayStr() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}


export default function App() {
  // State structure
  const [useCase, setUseCase] = useState({
    primaryTask: "",
    frequency: FREQUENCY_OPTIONS[0],
    expertise: EXPERTISE_OPTIONS[0],
  });
  const [weights, setWeights] = useState(Array(CRITERIA.length).fill(1));
  const [scores, setScores] = useState({
    tabbed: {
      scores: Array(CRITERIA.length).fill(0),
      notes: Array(CRITERIA.length).fill(""),
      dealBreakers: "",
    },
    accordion: {
      scores: Array(CRITERIA.length).fill(0),
      notes: Array(CRITERIA.length).fill(""),
      dealBreakers: "",
    },
  });

  // Export
  function handleExport() {
    const tabbedScore = weightedScore(scores.tabbed.scores, weights);
    const accordionScore = weightedScore(scores.accordion.scores, weights);
    const winner = getWinner(tabbedScore, accordionScore);
    const summary = {
      tabbedScore: Number(tabbedScore.toFixed(1)),
      accordionScore: Number(accordionScore.toFixed(1)),
      winner: winner ? winner : "Tie",
    };
    const data = {
      useCase,
      weights,
      tabbed: scores.tabbed,
      accordion: scores.accordion,
      summary,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([
      JSON.stringify(data, null, 2)
    ], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `drill-down-comparison-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Reset all scores/notes/deal-breakers
  function handleReset() {
    setScores({
      tabbed: {
        scores: Array(CRITERIA.length).fill(0),
        notes: Array(CRITERIA.length).fill(""),
        dealBreakers: "",
      },
      accordion: {
        scores: Array(CRITERIA.length).fill(0),
        notes: Array(CRITERIA.length).fill(""),
        dealBreakers: "",
      },
    });
  }

  // Derived values
  const tabbedScore = weightedScore(scores.tabbed.scores, weights);
  const accordionScore = weightedScore(scores.accordion.scores, weights);
  const winner = getWinner(tabbedScore, accordionScore);
  const hasAnyScore = [...scores.tabbed.scores, ...scores.accordion.scores].some(s => s > 0);
  const scoreDiff = Math.abs(tabbedScore - accordionScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-6 px-2 md:px-0 flex flex-col items-center">
      {/* Header */}
      <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl p-6 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-1">Drill-Down Panel Comparison Tool</h1>
        <p className="text-gray-600">Evaluate tabbed vs. accordion layouts for your dashboard</p>
      </div>

      {/* Use Case Context */}
      <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="primaryTask">Primary User Task</label>
          <input
            id="primaryTask"
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Investigate fraud alerts"
            value={useCase.primaryTask}
            onChange={e => setUseCase(u => ({ ...u, primaryTask: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="frequency">Frequency of Use</label>
          <select
            id="frequency"
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={useCase.frequency}
            onChange={e => setUseCase(u => ({ ...u, frequency: e.target.value }))}
          >
            {FREQUENCY_OPTIONS.map(opt => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="expertise">User Expertise</label>
          <select
            id="expertise"
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={useCase.expertise}
            onChange={e => setUseCase(u => ({ ...u, expertise: e.target.value }))}
          >
            {EXPERTISE_OPTIONS.map(opt => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Priority Weights */}
      <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Set Priority Weights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CRITERIA.map((c, i) => (
            <div key={c.name} className="flex flex-col">
              <span className="font-medium mb-1">{c.name}</span>
              <select
                className="border rounded px-2 py-1 focus:ring-2 focus:ring-blue-500"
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
        <div className="rounded-xl p-6 flex flex-col items-center text-blue-50 bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg relative">
          <BarChart3 className="absolute top-4 right-4 w-7 h-7 opacity-30" />
          <div className="text-5xl font-bold mb-2">{tabbedScore.toFixed(1)}%</div>
          <div className="font-semibold">Tabbed Layout</div>
        </div>
        <div className="rounded-xl p-6 flex flex-col items-center text-purple-50 bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg relative">
          <BarChart3 className="absolute top-4 right-4 w-7 h-7 opacity-30" />
          <div className="text-5xl font-bold mb-2">{accordionScore.toFixed(1)}%</div>
          <div className="font-semibold">Accordion Layout</div>
        </div>
      </div>

      {/* Recommendation Section */}
      {hasAnyScore && (
        <div className="w-full max-w-3xl mb-6">
          <div className="rounded-xl border-2 border-green-400 bg-gradient-to-br from-green-100 to-blue-100 p-6 shadow-lg">
            <h3 className="font-bold text-lg mb-2 text-green-900">Recommendation</h3>
            <div className="text-blue-900 text-base">
              {tabbedScore === accordionScore ? (
                <>
                  Both layouts scored equally ({tabbedScore.toFixed(1)}%). Review your notes and deal-breakers to make the final decision.
                </>
              ) : (
                <>
                  Based on your weighted evaluation, <span className="font-bold">{winner} Layout</span> scores higher ({Math.max(tabbedScore, accordionScore).toFixed(1)}% vs {Math.min(tabbedScore, accordionScore).toFixed(1)}%).
                  {scoreDiff < 10 && (
                    <span> However, the scores are close—consider reviewing your notes and deal-breakers before deciding.</span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Evaluation Criteria */}
      <div className="w-full max-w-3xl flex flex-col gap-6 mb-6">
        {CRITERIA.map((c, i) => (
          <div key={c.name} className="bg-white shadow-lg rounded-xl p-6">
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
              <div className="border-2 border-blue-200 bg-blue-50 rounded-lg p-3 flex flex-col">
                <div className="font-semibold text-blue-900 mb-2">Tabbed</div>
                <div className="flex gap-2 mb-2">
                  {[1,2,3,4,5].map(val => (
                    <button
                      key={val}
                      className={`w-10 h-10 rounded-full font-bold transition-all duration-150 transform focus:outline-none focus:ring-2 focus:ring-blue-500 ${scores.tabbed.scores[i] === val ? "bg-blue-600 text-white shadow scale-110" : "bg-gray-200 text-blue-900 hover:bg-blue-200"}`}
                      aria-label={`Tabbed score ${val}`}
                      onClick={() => setScores(s => ({
                        ...s,
                        tabbed: {
                          ...s.tabbed,
                          scores: s.tabbed.scores.map((v, idx) => idx === i ? val : v),
                        },
                      }))}
                    >{val}</button>
                  ))}
                </div>
                <textarea
                  className="rounded border px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Notes, observations, issues…"
                  value={scores.tabbed.notes[i]}
                  onChange={e => setScores(s => ({
                    ...s,
                    tabbed: {
                      ...s.tabbed,
                      notes: s.tabbed.notes.map((v, idx) => idx === i ? e.target.value : v),
                    },
                  }))}
                />
              </div>
              {/* Accordion Panel */}
              <div className="border-2 border-purple-200 bg-purple-50 rounded-lg p-3 flex flex-col">
                <div className="font-semibold text-purple-900 mb-2">Accordion</div>
                <div className="flex gap-2 mb-2">
                  {[1,2,3,4,5].map(val => (
                    <button
                      key={val}
                      className={`w-10 h-10 rounded-full font-bold transition-all duration-150 transform focus:outline-none focus:ring-2 focus:ring-purple-500 ${scores.accordion.scores[i] === val ? "bg-purple-600 text-white shadow scale-110" : "bg-gray-200 text-purple-900 hover:bg-purple-200"}`}
                      aria-label={`Accordion score ${val}`}
                      onClick={() => setScores(s => ({
                        ...s,
                        accordion: {
                          ...s.accordion,
                          scores: s.accordion.scores.map((v, idx) => idx === i ? val : v),
                        },
                      }))}
                    >{val}</button>
                  ))}
                </div>
                <textarea
                  className="rounded border px-2 py-1 text-sm focus:ring-2 focus:ring-purple-500"
                  rows={3}
                  placeholder="Notes, observations, issues…"
                  value={scores.accordion.notes[i]}
                  onChange={e => setScores(s => ({
                    ...s,
                    accordion: {
                      ...s.accordion,
                      notes: s.accordion.notes.map((v, idx) => idx === i ? e.target.value : v),
                    },
                  }))}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Deal Breakers */}
      <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Deal Breakers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-blue-900 font-semibold mb-1" htmlFor="tabbedDeal">Tabbed Layout</label>
            <textarea
              id="tabbedDeal"
              className="w-full border-blue-200 bg-blue-50 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="e.g., Can’t compare sections side-by-side…"
              value={scores.tabbed.dealBreakers}
              onChange={e => setScores(s => ({
                ...s,
                tabbed: { ...s.tabbed, dealBreakers: e.target.value },
              }))}
            />
          </div>
          <div>
            <label className="block text-purple-900 font-semibold mb-1" htmlFor="accordionDeal">Accordion Layout</label>
            <textarea
              id="accordionDeal"
              className="w-full border-purple-200 bg-purple-50 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-purple-500"
              rows={3}
              placeholder="e.g., Can’t compare sections side-by-side…"
              value={scores.accordion.dealBreakers}
              onChange={e => setScores(s => ({
                ...s,
                accordion: { ...s.accordion, dealBreakers: e.target.value },
              }))}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-10">
        <button
          className="flex items-center gap-2 bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold px-6 py-3 rounded-lg shadow text-lg transition-all focus:outline-none focus:ring-2 focus:ring-gray-500"
          onClick={handleReset}
        >
          <RotateCcw className="w-5 h-5" /> Reset All Scores
        </button>
        <button
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-lg shadow text-lg transition-all focus:outline-none focus:ring-2 focus:ring-green-500"
          onClick={handleExport}
        >
          <Download className="w-5 h-5" /> Export Results
        </button>
      </div>
    </div>
  );
}
