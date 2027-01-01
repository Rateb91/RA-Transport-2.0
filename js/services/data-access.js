import { getSupabaseClient } from "./supabase-client.js";

const PAGE_SIZE = 1000;

function assertTableName(table) {
  if (typeof table !== "string" || !/^[a-z][a-z0-9_]*$/.test(table)) {
    throw new TypeError("Ungültiger Tabellenname.");
  }
}

export async function selectAllRows(table, configureQuery = query => query) {
  assertTableName(table);
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    let query = getSupabaseClient().from(table).select("*");
    query = configureQuery(query) || query;
    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = Array.isArray(data) ? data : [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

export async function selectOne(table, configureQuery = query => query) {
  assertTableName(table);
  let query = getSupabaseClient().from(table).select("*");
  query = configureQuery(query) || query;
  const { data, error } = await query.single();
  if (error) throw error;
  return data;
}

export async function insertRow(table, values) {
  assertTableName(table);
  const { data, error } = await getSupabaseClient().from(table).insert(values).select().single();
  if (error) throw error;
  return data;
}

export async function updateRows(table, values, configureQuery) {
  assertTableName(table);
  if (typeof configureQuery !== "function") throw new TypeError("Für Änderungen muss ein Filter angegeben werden.");
  let query = getSupabaseClient().from(table).update(values);
  query = configureQuery(query) || query;
  const { data, error } = await query.select();
  if (error) throw error;
  return data || [];
}

export async function deleteRows(table, configureQuery) {
  assertTableName(table);
  if (typeof configureQuery !== "function") throw new TypeError("Zum Löschen muss ein Filter angegeben werden.");
  let query = getSupabaseClient().from(table).delete();
  query = configureQuery(query) || query;
  const { data, error } = await query.select();
  if (error) throw error;
  return data || [];
}
