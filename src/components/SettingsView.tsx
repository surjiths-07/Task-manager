import React, { useEffect, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, refreshAll, tasks, projects, showToast, signOut } =
    useTaskFlow();

  const [userName, setUserName] = useState(settings.userName);
  const [userRole, setUserRole] = useState(settings.userRole);
  const [workspaceName, setWorkspaceName] = useState(settings.workspaceName);
  const [sprintName, setSprintName] = useState(settings.sprintName);
  const [sprintGoalTitle, setSprintGoalTitle] = useState(settings.sprintGoalTitle);
  const [sprintTargetPoints, setSprintTargetPoints] = useState(settings.sprintTargetPoints);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUserName(settings.userName);
    setUserRole(settings.userRole);
    setWorkspaceName(settings.workspaceName);
    setSprintName(settings.sprintName);
    setSprintGoalTitle(settings.sprintGoalTitle);
    setSprintTargetPoints(settings.sprintTargetPoints);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({
        userName: userName.trim() || settings.userName,
        userRole: userRole.trim() || settings.userRole,
        workspaceName: workspaceName.trim() || settings.workspaceName,
        sprintName: sprintName.trim() || settings.sprintName,
        sprintGoalTitle: sprintGoalTitle.trim() || settings.sprintGoalTitle,
        sprintTargetPoints: Math.max(10, Number(sprintTargetPoints) || 55),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify({ settings, projects, tasks }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'taskflow-workspace-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Workspace backup downloaded');
  };

  return (
    <div className="p-space-md lg:p-space-lg max-w-4xl mx-auto w-full space-y-space-lg">
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
          Workspace Settings
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Configure your profile, active sprint goals, and PostgreSQL workspace preferences
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-6"
      >
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-4">
            Profile &amp; Workspace
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Email (verified via Supabase Auth)
              </label>
              <input
                type="email"
                value={settings.userEmail}
                disabled
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low/60 text-on-surface-variant font-body-md text-body-md cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Role
              </label>
              <input
                type="text"
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Workspace Name
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-surface-container-high">
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-4">
            Sprint Configuration
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Active Sprint
              </label>
              <input
                type="text"
                value={sprintName}
                onChange={(e) => setSprintName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Sprint Goal Title
              </label>
              <input
                type="text"
                value={sprintGoalTitle}
                onChange={(e) => setSprintGoalTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Target Story Points
              </label>
              <input
                type="number"
                min={10}
                max={1000}
                value={sprintTargetPoints}
                onChange={(e) => setSprintTargetPoints(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:brightness-105 disabled:opacity-60 transition-all"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Data & Session Management */}
      <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            Cloud Sync &amp; Session
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Synced {tasks.length} tasks and {projects.length} projects with Supabase PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => void refreshAll()}
            className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium transition-colors"
          >
            Sync Now
          </button>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium transition-colors"
          >
            Export Backup JSON
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="px-4 py-2 rounded-lg bg-error-container text-on-error-container hover:brightness-95 font-label-md text-label-md font-semibold transition-all"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
