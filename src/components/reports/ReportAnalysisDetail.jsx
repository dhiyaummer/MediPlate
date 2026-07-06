import React from 'react';
import { 
  HeartPulse, 
  Activity, 
  AlertTriangle, 
  Smile, 
  CheckCircle2, 
  XCircle, 
  Layers, 
  ShieldAlert,
  FlameKindling
} from 'lucide-react';
import AnalysisCard from './AnalysisCard';

const ReportAnalysisDetail = ({ analysis }) => {
  if (!analysis) return null;

  const {
    summary = '',
    conditions = [],
    abnormal_markers = [],
    foods_to_avoid = [],
    recommended_foods = [],
    recommended_nutrients = [],
    warnings = [],
    lifestyle = [],
    risk_score = 0
  } = analysis;

  // Determine risk level category
  const getRiskDetails = (score) => {
    if (score < 40) return { label: 'Low Risk', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (score <= 70) return { label: 'Moderate Risk', color: 'text-amber-500', bar: 'bg-amber-500' };
    return { label: 'High Clinical Risk', color: 'text-rose-600 dark:text-rose-455', bar: 'bg-rose-600' };
  };

  const risk = getRiskDetails(risk_score);

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-200">
      
      {/* Top Section: summary & risk score gauge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Patient Summary */}
        <div className="md:col-span-2">
          <AnalysisCard title="Diagnostic Clinical Summary" icon={Activity}>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-350 leading-relaxed uppercase tracking-[0.015em] mb-2 font-mono">
              [Redacted AI Analysis Transcript]
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-200 mt-2 font-medium">
              {summary || 'No diagnostic summary extracted.'}
            </p>
          </AnalysisCard>
        </div>

        {/* Risk Score */}
        <div className="md:col-span-1">
          <AnalysisCard title="Dietary Risk Metric" icon={HeartPulse}>
            <div className="text-center py-4 flex flex-col items-center">
              <span className="text-4xl sm:text-5xl font-black text-slate-800 dark:text-slate-100 block tracking-tight">
                {risk_score}
                <span className="text-sm font-bold text-slate-400">/100</span>
              </span>
              <span className={`text-xs font-black uppercase tracking-widest mt-1 block ${risk.color}`}>
                {risk.label}
              </span>
              
              {/* Score bar */}
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-805 rounded-full overflow-hidden mt-6 border border-slate-200/50 dark:border-slate-800/40">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${risk.bar}`}
                  style={{ width: `${risk_score}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-3">
                Safety Filter Threshold
              </p>
            </div>
          </AnalysisCard>
        </div>
      </div>

      {/* Second Section: Conditions & Biomarkers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conditions */}
        <div className="flex flex-col">
          <AnalysisCard title="Identified Medical Profiles" icon={FlameKindling}>
            {conditions.length === 0 ? (
              <p className="text-xs text-slate-450 italic">No specific medical conditions identified.</p>
            ) : (
              <div className="flex flex-wrap gap-2.5 mt-2">
                {conditions.map((condition, idx) => (
                  <span 
                    key={idx}
                    className="px-3.5 py-1.5 rounded-2xl text-xs font-extrabold uppercase tracking-wide bg-rose-50 dark:bg-rose-955/15 text-rose-600 dark:text-rose-455 border border-rose-100 dark:border-rose-950/20"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            )}

            {recommended_nutrients.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-805">
                <h5 className="font-extrabold text-[10px] uppercase tracking-widest text-slate-400 mb-2.5">
                  Targeted Micro/Macro Nutrients
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {recommended_nutrients.map((n, idx) => (
                    <span 
                      key={idx}
                      className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800/60 text-slate-655 dark:text-slate-350 border border-slate-105 dark:border-slate-800"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </AnalysisCard>
        </div>

        {/* Abnormal Biomarkers */}
        <div className="flex flex-col">
          <AnalysisCard title="Out-of-Range Biomarkers" icon={Layers}>
            {abnormal_markers.length === 0 ? (
              <p className="text-xs text-slate-450 italic mt-2">All scanned bio-indicators fall within reference range.</p>
            ) : (
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-805 text-slate-450 font-bold uppercase tracking-wider">
                      <th className="py-2">Biomarker</th>
                      <th className="py-2 text-right">Value</th>
                      <th className="py-2 text-right">Deviation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {abnormal_markers.map((marker, idx) => (
                      <tr key={idx} className="border-b border-slate-100/50 dark:border-slate-805/30 font-semibold">
                        <td className="py-3.5 text-slate-700 dark:text-slate-205">{marker.marker}</td>
                        <td className="py-3.5 text-right text-slate-900 dark:text-slate-100 font-extrabold">{marker.value}</td>
                        <td className="py-3.5 text-right">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-bold
                            ${marker.severity.toLowerCase() === 'high' 
                              ? 'bg-rose-50 dark:bg-rose-955/20 text-rose-600 dark:text-rose-455'
                              : marker.severity.toLowerCase() === 'low'
                                ? 'bg-amber-50 dark:bg-amber-955/20 text-amber-600 dark:text-amber-450'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full 
                              ${marker.severity.toLowerCase() === 'high' 
                                ? 'bg-rose-600'
                                : marker.severity.toLowerCase() === 'low'
                                  ? 'bg-amber-500'
                                  : 'bg-slate-400'
                              }`}
                            />
                            {marker.severity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AnalysisCard>
        </div>
      </div>

      {/* Third Section: Foods to Eat vs Avoid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recommended Foods */}
        <div className="flex flex-col">
          <div className="glass-panel p-5 rounded-3xl border border-emerald-500/10 dark:border-emerald-950/20 bg-emerald-50/5 dark:bg-emerald-950/5 shadow-inner">
            <div className="flex items-center gap-2 mb-4 bg-emerald-50/50 dark:bg-emerald-950/20 w-fit px-3.5 py-1.5 rounded-2xl border border-emerald-100 dark:border-emerald-950/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-450" />
              <h4 className="font-extrabold text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                Recommended Foods to Include
              </h4>
            </div>
            {recommended_foods.length === 0 ? (
              <p className="text-xs text-slate-450 italic">No recommendations details provided.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {recommended_foods.map((food, idx) => (
                  <li key={idx} className="flex items-center gap-2 bg-emerald-50/10 dark:bg-emerald-955/5 p-2 rounded-xl border border-emerald-100/10 hover:border-emerald-200/20 transition-all">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                    <span className="truncate">{food}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Foods to Avoid */}
        <div className="flex flex-col">
          <div className="glass-panel p-5 rounded-3xl border border-rose-500/10 dark:border-rose-955/20 bg-rose-50/5 dark:bg-rose-955/5 shadow-inner">
            <div className="flex items-center gap-2 mb-4 bg-rose-50/50 dark:bg-rose-955/20 w-fit px-3.5 py-1.5 rounded-2xl border border-rose-100 dark:border-rose-955/30">
              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-455" />
              <h4 className="font-extrabold text-xs uppercase tracking-widest text-rose-700 dark:text-rose-400">
                Critical Foods to Avoid
              </h4>
            </div>
            {foods_to_avoid.length === 0 ? (
              <p className="text-xs text-slate-450 italic">No restriction details provided.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-350">
                {foods_to_avoid.map((food, idx) => (
                  <li key={idx} className="flex items-center gap-2 bg-rose-50/10 dark:bg-rose-955/5 p-2 rounded-xl border border-rose-100/10 hover:border-rose-200/20 transition-all">
                    <span className="w-1.5 h-1.5 bg-rose-650 rounded-full flex-shrink-0" />
                    <span className="truncate">{food}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Fourth Section: Warnings & Lifestyle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Warnings */}
        <div className="flex flex-col">
          <AnalysisCard title="Contraindications & Warnings" icon={AlertTriangle}>
            {warnings.length === 0 ? (
              <p className="text-xs text-slate-455 italic">No medical alerts detected in report.</p>
            ) : (
              <div className="space-y-2 mt-2">
                {warnings.map((warning, idx) => (
                  <div key={idx} className="flex gap-2.5 p-3 rounded-2xl bg-amber-50/10 dark:bg-amber-955/5 border border-amber-200/10 text-amber-700 dark:text-amber-450">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span className="text-xs font-bold leading-normal">{warning}</span>
                  </div>
                ))}
              </div>
            )}
          </AnalysisCard>
        </div>

        {/* Lifestyle */}
        <div className="flex flex-col">
          <AnalysisCard title="Lifestyle Modifications" icon={Smile}>
            {lifestyle.length === 0 ? (
              <p className="text-xs text-slate-450 italic">No recommendations details provided.</p>
            ) : (
              <div className="space-y-2.5 mt-2">
                {lifestyle.map((advice, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start p-2.5 rounded-xl hover:bg-slate-100/30 dark:hover:bg-slate-800/40 transition-colors">
                    <div className="w-5 h-5 rounded-full bg-rose-500/10 text-rose-550 flex items-center justify-center flex-shrink-0 text-xs font-extrabold font-mono">
                      {idx + 1}
                    </div>
                    <span className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-300">
                      {advice}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AnalysisCard>
        </div>
      </div>

    </div>
  );
};

export default ReportAnalysisDetail;
