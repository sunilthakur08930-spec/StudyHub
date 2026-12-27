import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PIE_COLORS = ["#f59e0b", "#57534e"];

export default function StudyChartsCard({ tasks = [], notes = [], subjects = ["Maths", "Science", "IT"] }) {
  const subjectData = subjects.map((subject) => ({
    subject,
    tasks: tasks.filter((t) => t.subject === subject).length,
    notes: notes.filter((n) => n.subject === subject).length,
  }));

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = Math.max(tasks.length - completedCount, 0);

  const completionData = [
    { name: "Completed", value: completedCount },
    { name: "Pending", value: pendingCount },
  ];

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-800 bg-stone-900/95 p-4">
          <p className="text-xs text-stone-400">Total Tasks</p>
          <p className="mt-1 text-2xl font-bold text-amber-400">{tasks.length}</p>
        </div>
        <div className="rounded-xl border border-stone-800 bg-stone-900/95 p-4">
          <p className="text-xs text-stone-400">Completed</p>
          <p className="mt-1 text-2xl font-bold text-stone-100">{completedCount}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-stone-800 bg-stone-900/95 p-4 sm:col-span-1">
          <p className="text-xs text-stone-400">Total Notes</p>
          <p className="mt-1 text-2xl font-bold text-amber-400">{notes.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-800 bg-stone-900/95 p-5 shadow-lg">
          <h3 className="mb-4 text-sm font-semibold text-amber-400">Subject-wise Tasks & Notes</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <XAxis dataKey="subject" stroke="#a8a29e" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#a8a29e" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0c0a09",
                    borderColor: "#292524",
                    color: "#f5f5f4",
                    borderRadius: "10px",
                  }}
                />
                <Bar dataKey="tasks" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="notes" fill="#78716c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-800 bg-stone-900/95 p-5 shadow-lg">
          <h3 className="mb-4 text-sm font-semibold text-amber-400">Task Completion</h3>
          <div className="h-60 w-full">
            {tasks.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-stone-400">
                No tasks to chart yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={completionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {completionData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0c0a09",
                      borderColor: "#292524",
                      color: "#f5f5f4",
                      borderRadius: "10px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
