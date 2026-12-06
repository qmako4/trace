-- Trace — fix: scan_history.logged
-- hooks/useScan.ts inserts `logged` and hooks/useLogScan.ts updates it,
-- but no earlier migration created the column or allowed updates, so
-- real-mode (Supabase) scans failed on insert. Safe to re-run.

alter table scan_history add column if not exists logged boolean not null default false;

drop policy if exists "users update own scans" on scan_history;
create policy "users update own scans"
  on scan_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
