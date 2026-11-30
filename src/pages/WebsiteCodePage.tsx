import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  EyeOff,
  FileCode2,
  FolderOpen,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface CodeFileEntry {
  path: string;
  sizeBytes: number;
  redactedCount: number;
  content: string;
}

const BLUR_TOKEN_REGEX = /(<<BLUR:[^>]+>>)/g;

function renderRedactedLine(line: string) {
  const parts = line.split(BLUR_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (part.startsWith('<<BLUR:') && part.endsWith('>>')) {
      const label = part.slice(7, -2);
      return (
        <span
          key={idx}
          title="Confidential information blurred"
          aria-label="Confidential information blurred"
          className="inline-block mx-0.5 px-2 py-0.5 rounded bg-slate-700/80 text-slate-200 blur-[5px] select-none pointer-events-none align-baseline"
        >
          {label}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function WebsiteCodePage() {
  const [files, setFiles] = useState<CodeFileEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedPath, setCopiedPath] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    async function fetchCode() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await fetch('/api/website-code');
        const json = await res.json();
        if (!res.ok || !Array.isArray(json?.files)) {
          throw new Error(json?.error || 'Could not load website source files.');
        }
        if (cancelled) return;
        const list = json.files as CodeFileEntry[];
        setFiles(list);
        if (list.length > 0) {
          const defaultFile =
            list.find((f) => f.path === 'src/App.tsx') ?? list[0];
          setSelectedPath(defaultFile.path);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Unable to load website source code right now.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchCode();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q),
    );
  }, [files, searchQuery]);

  const groupedFolders = useMemo(() => {
    const map = new Map<string, CodeFileEntry[]>();
    for (const file of filteredFiles) {
      const slashIdx = file.path.lastIndexOf('/');
      const folder = slashIdx === -1 ? 'root' : file.path.slice(0, slashIdx);
      const list = map.get(folder) ?? [];
      list.push(file);
      map.set(folder, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      if (a === 'root') return -1;
      if (b === 'root') return 1;
      return a.localeCompare(b);
    });
  }, [filteredFiles]);

  const activeFile = useMemo(() => {
    return (
      files.find((f) => f.path === selectedPath) ??
      filteredFiles[0] ??
      files[0] ??
      null
    );
  }, [files, filteredFiles, selectedPath]);

  const activeLines = useMemo(() => {
    if (!activeFile) return [];
    return activeFile.content.split('\n');
  }, [activeFile]);

  const totalBlurredCount = useMemo(() => {
    return files.reduce((sum, f) => sum + (f.redactedCount || 0), 0);
  }, [files]);

  const handleCopyFile = async () => {
    if (!activeFile) return;
    const safeText = activeFile.content.replace(
      /<<BLUR:[^>]+>>/g,
      '[BLURRED CONFIDENTIAL]',
    );
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(safeText);
      }
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(''), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-indigo-600" />
              <span>Full source code viewer</span>
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Website{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Code
              </span>
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Browse every HTML, TypeScript, React, server, and configuration file powering this website—with all confidential passwords, emails, and keys blurred out.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold shrink-0">
            <motion.span
              whileHover={{ scale: 1.04, y: -1 }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 tabular-nums"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600 animate-gentle-bob" />
              <span>{totalBlurredCount} confidential items blurred</span>
            </motion.span>
            <motion.span
              whileHover={{ scale: 1.04, y: -1 }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 border border-sky-300 text-blue-900 tabular-nums"
            >
              <FileCode2 className="w-4 h-4 text-blue-600" />
              <span>{files.length} source files</span>
            </motion.span>
          </div>
        </motion.div>

        {/* Confidentiality Notice */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.05 }}
          className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-slate-100 border-2 border-indigo-500/60 flex items-start gap-3 shadow-sm"
        >
          <EyeOff className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 animate-wiggle" />
          <p className="text-xs sm:text-sm leading-relaxed">
            <strong>Privacy protection active:</strong> Owner passwords, private notification emails, API keys, database IDs, and environment secrets are stripped on the server and replaced with{' '}
            <span className="inline-block px-1.5 py-0.5 rounded bg-slate-700 text-slate-200 blur-[4px] select-none mx-1">
              REDACTED
            </span>{' '}
            blurred placeholders before reaching your browser.
          </p>
        </motion.div>

        {loading ? (
          <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-sm font-semibold text-slate-600">
            Loading website source files...
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="bg-white/95 border-2 border-red-200 rounded-3xl p-7 flex items-start gap-3 text-red-900 text-sm font-semibold"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>{loadError}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Sidebar File Browser */}
            <aside className="lg:col-span-4 xl:col-span-3 bg-white/95 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-4 shadow-[0_8px_0_0_rgba(14,165,233,0.14)] space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search filename or code..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="max-h-[540px] overflow-y-auto space-y-3 pr-1">
                {groupedFolders.length === 0 ? (
                  <p className="text-xs text-slate-500 p-2">No matching files.</p>
                ) : (
                  groupedFolders.map(([folder, folderFiles]) => (
                    <div key={folder} className="space-y-1">
                      <p className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{folder}</span>
                      </p>
                      <div className="space-y-1">
                        {folderFiles.map((file) => {
                          const active = activeFile?.path === file.path;
                          const shortName = file.path.includes('/')
                            ? file.path.slice(file.path.lastIndexOf('/') + 1)
                            : file.path;
                          return (
                            <motion.button
                              key={file.path}
                              type="button"
                              whileHover={{ x: 3 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setSelectedPath(file.path)}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs font-mono transition-colors cursor-pointer ${
                                active
                                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                                  : 'text-slate-700 hover:bg-sky-50'
                              }`}
                            >
                              <span className="truncate">{shortName}</span>
                              {file.redactedCount > 0 && (
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-sans font-bold shrink-0 tabular-nums ${
                                    active
                                      ? 'bg-blue-800 text-sky-100'
                                      : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {file.redactedCount} blurred
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </aside>

            {/* Dark Code Viewer */}
            <section className="lg:col-span-8 xl:col-span-9 bg-slate-950 border-2 border-slate-800 rounded-3xl overflow-hidden shadow-[0_10px_0_0_rgba(15,23,42,0.22)]">
              {activeFile ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFile.path}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div className="bg-slate-900 px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs sm:text-sm font-bold text-sky-300 truncate">
                          {activeFile.path}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {activeLines.length} lines · {(activeFile.sizeBytes / 1024).toFixed(1)} KB
                          {activeFile.redactedCount > 0
                            ? ` · ${activeFile.redactedCount} confidential item(s) blurred`
                            : ''}
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => void handleCopyFile()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold cursor-pointer shrink-0"
                      >
                        {copiedPath === activeFile.path ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copied (Redacted)</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy File</span>
                          </>
                        )}
                      </motion.button>
                    </div>

                    <div className="max-h-[600px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                      <table className="w-full border-collapse">
                        <tbody>
                          {activeLines.map((line, i) => (
                            <tr key={i} className="hover:bg-slate-900/60">
                              <td className="select-none pr-4 text-right text-slate-600 tabular-nums align-top w-10">
                                {i + 1}
                              </td>
                              <td className="whitespace-pre text-slate-200">
                                {line.length > 0 ? renderRedactedLine(line) : ' '}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="p-8 text-sm text-slate-400">
                  Select a file from the left to view its source code.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
