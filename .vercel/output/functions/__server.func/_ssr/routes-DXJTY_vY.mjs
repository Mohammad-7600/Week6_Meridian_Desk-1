import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { n as Check } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DXJTY_vY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Fictional lab inventory. External addresses are documentation ranges only. */
var ASSETS = [
	{
		hostname: "ssh-gw",
		ip: "10.4.1.12",
		owner: "NetOps",
		dept: "Infrastructure",
		criticality: "critical",
		role: "SSH bastion"
	},
	{
		hostname: "web-01",
		ip: "10.4.8.20",
		owner: "Platform",
		dept: "Engineering",
		criticality: "high",
		role: "Public site"
	},
	{
		hostname: "WS-FIN-14",
		ip: "10.4.20.14",
		owner: "Jordan Okonkwo",
		dept: "Finance",
		criticality: "high",
		role: "Workstation"
	},
	{
		hostname: "WS-HR-03",
		ip: "10.4.20.22",
		owner: "Mina Adebayo",
		dept: "People",
		criticality: "medium",
		role: "Workstation"
	}
];
var DIRECTORY = [
	{
		user: "j.okonkwo",
		name: "Jordan Okonkwo",
		title: "Finance analyst",
		dept: "Finance",
		privileged: false
	},
	{
		user: "m.adebayo",
		name: "Mina Adebayo",
		title: "People coordinator",
		dept: "People",
		privileged: false
	},
	{
		user: "a.khan",
		name: "Amir Khan",
		title: "Platform engineer",
		dept: "Engineering",
		privileged: false
	},
	{
		user: "l.nunez",
		name: "Luz Nunez",
		title: "Accountant",
		dept: "Finance",
		privileged: false
	},
	{
		user: "svc-backup",
		name: "Backup service",
		title: "Service account",
		dept: "Infrastructure",
		privileged: true
	}
];
var INTEL = [
	{
		ip: "198.51.100.23",
		label: "Lab hostile range (TEST-NET-2)",
		confidence: "high",
		source: "lab-intel"
	},
	{
		ip: "198.51.100.77",
		label: "Lab C2 range (TEST-NET-2)",
		confidence: "high",
		source: "lab-intel"
	},
	{
		ip: "203.0.113.90",
		label: "Lab unsolicited hosting (TEST-NET-3)",
		confidence: "medium",
		source: "lab-intel"
	},
	{
		ip: "203.0.113.50",
		label: "Lab external scanner (TEST-NET-3)",
		confidence: "medium",
		source: "lab-intel"
	}
];
var INFRA = /* @__PURE__ */ new Set([
	"8.8.8.8",
	"1.1.1.1",
	"9.9.9.9"
]);
function assetByHost(host) {
	if (!host) return void 0;
	const key = host.toLowerCase();
	return ASSETS.find((a) => a.hostname.toLowerCase() === key);
}
function assetByIp(ip) {
	if (!ip) return void 0;
	return ASSETS.find((a) => a.ip === ip);
}
function directoryUser(user) {
	if (!user) return void 0;
	const key = user.toLowerCase();
	return DIRECTORY.find((u) => u.user === key);
}
function intelFor(ip) {
	if (!ip) return void 0;
	return INTEL.find((i) => i.ip === ip);
}
function isPrivileged(user) {
	return directoryUser(user)?.privileged ?? false;
}
function eventKeys(event) {
	const keys = /* @__PURE__ */ new Set();
	const src = ipKey(event.srcIp);
	const dst = ipKey(event.dstIp);
	if (src) keys.add(src);
	if (dst) keys.add(dst);
	if (event.user) keys.add(`user:${event.user.toLowerCase()}`);
	if (event.host) {
		keys.add(`host:${event.host.toLowerCase()}`);
		const asset = assetByHost(event.host);
		const hostIp = asset ? ipKey(asset.ip) : null;
		if (hostIp) keys.add(hostIp);
	}
	for (const ip of [event.srcIp, event.dstIp]) {
		const asset = assetByIp(ip);
		if (asset) keys.add(`host:${asset.hostname.toLowerCase()}`);
	}
	return [...keys];
}
function ipKey(ip) {
	if (!ip || INFRA.has(ip)) return null;
	return `ip:${ip}`;
}
function bareUser(user) {
	const parts = user.split(/[/\\]/);
	return (parts[parts.length - 1] || user).toLowerCase();
}
function shortHash(input) {
	let h = 0x811c9dc5;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0).toString(16).padStart(8, "0");
}
var EVIDENCE_CAP = 24;
function ms(iso) {
	return Date.parse(iso);
}
function densest(items, windowMs) {
	const sorted = [...items].sort((a, b) => ms(a.ts) - ms(b.ts));
	let best = [];
	let j = 0;
	for (let i = 0; i < sorted.length; i++) {
		while (ms(sorted[i].ts) - ms(sorted[j].ts) > windowMs) j += 1;
		if (i - j + 1 > best.length) best = sorted.slice(j, i + 1);
	}
	return best;
}
function groupBy(events, keyFn) {
	const map = /* @__PURE__ */ new Map();
	for (const event of events) {
		const key = keyFn(event);
		if (!key) continue;
		const bucket = map.get(key);
		if (bucket) bucket.push(event);
		else map.set(key, [event]);
	}
	return map;
}
function uniq(values) {
	const set = /* @__PURE__ */ new Set();
	for (const value of values) if (value) set.add(value);
	return [...set];
}
function pack(evidence, extraKeys = []) {
	const sorted = [...evidence].sort((a, b) => a.ts.localeCompare(b.ts));
	const keys = new Set(extraKeys);
	for (const event of sorted) for (const key of eventKeys(event)) keys.add(key);
	return {
		ts: sorted[0]?.ts ?? (/* @__PURE__ */ new Date(0)).toISOString(),
		keys: [...keys],
		evidence: sorted.slice(0, EVIDENCE_CAP),
		evidenceCount: sorted.length
	};
}
function minutes(spanMs) {
	return Math.max(1, Math.round(spanMs / 6e4));
}
var SCANNER = /nikto|sqlmap|nuclei|masscan|dirbuster|gobuster|acunetix|nmap|zgrab|wpscan/i;
var TRAVERSAL = /\.\.|%2e%2e|%2fetc%2fpasswd|\/etc\/passwd|\/etc\/shadow/i;
var ENCODED = /-enc\b|encodedcommand|frombase64string|iex\s*\(|downloadstring/i;
var SHADOW = /vssadmin(\.exe)?\s+delete\s+shadows|shadowcopy\s+delete|recoveryenabled\s+no/i;
var LOCKED = /\.(locked|encrypted|crypt|ryk)$/i;
function parentZone(query) {
	const labels = query.toLowerCase().split(".").filter(Boolean);
	if (labels.length <= 2) return labels.join(".");
	return labels.slice(-3).join(".");
}
function entropy(value) {
	if (!value) return 0;
	const freq = /* @__PURE__ */ new Map();
	for (const ch of value) freq.set(ch, (freq.get(ch) ?? 0) + 1);
	let h = 0;
	for (const count of freq.values()) {
		const p = count / value.length;
		h -= p * Math.log2(p);
	}
	return h;
}
function beacon$1(events) {
	if (events.length < 6) return null;
	const times = events.map((e) => ms(e.ts)).sort((a, b) => a - b);
	const gaps = [];
	for (let i = 1; i < times.length; i++) gaps.push((times[i] - times[i - 1]) / 1e3);
	const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
	if (mean < 20 || mean > 180) return null;
	const variance = gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length;
	const cv = Math.sqrt(variance) / mean;
	if (cv >= .15) return null;
	return {
		mean,
		cv
	};
}
var RULES = [
	{
		id: "AUTH-001",
		title: "SSH brute force",
		description: "Eight or more failed SSH passwords from one address inside ten minutes.",
		severity: "high",
		mitre: "T1110.001",
		mitreName: "Password guessing",
		tactic: "Credential Access",
		domain: "Authentication",
		run: (events) => {
			const fails = events.filter((e) => e.action === "ssh.login.failed" && e.srcIp);
			const hits = [];
			for (const [ip, group] of groupBy(fails, (e) => e.srcIp)) {
				const window = densest(group, 6e5);
				if (window.length < 8) continue;
				const span = ms(window[window.length - 1].ts) - ms(window[0].ts);
				const users = uniq(window.map((e) => e.user));
				hits.push({
					title: `SSH brute force from ${ip}`,
					summary: `${window.length} failed SSH passwords (${users.length} account${users.length === 1 ? "" : "s"}) from ${ip} inside ${minutes(span)} min.`,
					entity: ip,
					...pack(window)
				});
			}
			return hits;
		}
	},
	{
		id: "AUTH-002",
		title: "Password spray",
		description: "One address fails against six or more different accounts inside ten minutes.",
		severity: "high",
		mitre: "T1110.003",
		mitreName: "Password spraying",
		tactic: "Credential Access",
		domain: "Authentication",
		run: (events) => {
			const fails = events.filter((e) => e.action === "ssh.login.failed" && e.srcIp);
			const hits = [];
			for (const [ip, group] of groupBy(fails, (e) => e.srcIp)) {
				const window = densest(group, 6e5);
				const users = uniq(window.map((e) => e.user));
				if (users.length < 6) continue;
				hits.push({
					title: `Password spray from ${ip}`,
					summary: `${ip} failed login against ${users.length} accounts (${users.slice(0, 6).join(", ")}${users.length > 6 ? "…" : ""}) inside ten minutes.`,
					entity: ip,
					...pack(window)
				});
			}
			return hits;
		}
	},
	{
		id: "AUTH-003",
		title: "Success after failures",
		description: "A successful SSH login from an address with at least five failures in the previous fifteen minutes.",
		severity: "critical",
		mitre: "T1078",
		mitreName: "Valid accounts",
		tactic: "Defense Evasion",
		domain: "Authentication",
		run: (events) => {
			const hits = [];
			const fails = events.filter((e) => e.action === "ssh.login.failed");
			for (const success of events.filter((e) => e.action === "ssh.login.success" && e.srcIp)) {
				const prior = fails.filter((e) => e.srcIp === success.srcIp && ms(success.ts) - ms(e.ts) <= 9e5 && ms(success.ts) >= ms(e.ts));
				if (prior.length < 5) continue;
				const evidence = [...prior, success];
				hits.push({
					title: `Login succeeded after failures (${success.user})`,
					summary: `${success.user} authenticated from ${success.srcIp} after ${prior.length} failed passwords from that address.`,
					entity: success.user ?? success.srcIp ?? "unknown",
					...pack(evidence)
				});
			}
			return hits;
		}
	},
	{
		id: "AUTH-004",
		title: "Off-hours privileged login",
		description: "A privileged account authenticates between 00:00 and 05:00 UTC.",
		severity: "medium",
		mitre: "T1078.003",
		mitreName: "Local accounts",
		tactic: "Defense Evasion",
		domain: "Authentication",
		run: (events) => {
			const hits = [];
			for (const success of events.filter((e) => e.action === "ssh.login.success")) {
				if (!isPrivileged(success.user)) continue;
				if (new Date(success.ts).getUTCHours() >= 5) continue;
				hits.push({
					title: `Off-hours login for ${success.user}`,
					summary: `Privileged account ${success.user} authenticated from ${success.srcIp ?? "an unknown address"} at ${success.ts.slice(11, 16)} UTC.`,
					entity: success.user ?? "privileged",
					...pack([success])
				});
			}
			return hits;
		}
	},
	{
		id: "AUTH-005",
		title: "Known-bad address authenticated",
		description: "A successful login comes from an address on the lab intel list.",
		severity: "critical",
		mitre: "T1078",
		mitreName: "Valid accounts",
		tactic: "Initial Access",
		domain: "Authentication",
		run: (events) => {
			const hits = [];
			for (const success of events.filter((e) => e.action === "ssh.login.success")) {
				const intel = intelFor(success.srcIp);
				if (!intel) continue;
				hits.push({
					title: `Auth from intel address ${success.srcIp}`,
					summary: `${success.user} signed in from ${success.srcIp}, listed as ${intel.label}.`,
					entity: success.srcIp ?? success.user ?? "unknown",
					...pack([success])
				});
			}
			return hits;
		}
	},
	{
		id: "END-001",
		title: "Encoded PowerShell",
		description: "A PowerShell process starts with an encoded command or a download cradle.",
		severity: "high",
		mitre: "T1059.001",
		mitreName: "PowerShell",
		tactic: "Execution",
		domain: "Endpoint",
		run: (events) => {
			const hits = [];
			for (const event of events.filter((e) => e.action === "process.start")) {
				const blob = `${event.process ?? ""} ${event.cmdline ?? ""}`;
				if (!/powershell/i.test(blob) || !ENCODED.test(blob)) continue;
				hits.push({
					title: `Encoded PowerShell on ${event.host ?? "a host"}`,
					summary: `${event.user ?? "A user"} started PowerShell with a hidden or encoded command on ${event.host ?? "an unnamed host"}.`,
					entity: event.host ?? event.user ?? "endpoint",
					...pack([event])
				});
			}
			return hits;
		}
	},
	{
		id: "END-002",
		title: "Shadow copy deletion",
		description: "vssadmin, wmic, or bcdedit is used to remove recovery points.",
		severity: "critical",
		mitre: "T1490",
		mitreName: "Inhibit system recovery",
		tactic: "Impact",
		domain: "Endpoint",
		run: (events) => {
			const hits = [];
			for (const event of events.filter((e) => e.action === "process.start")) {
				const blob = `${event.process ?? ""} ${event.cmdline ?? ""}`;
				if (!SHADOW.test(blob)) continue;
				hits.push({
					title: `Shadow copies deleted on ${event.host ?? "a host"}`,
					summary: `${event.user ?? "A user"} ran a command that deletes volume shadow copies on ${event.host ?? "an unnamed host"}.`,
					entity: event.host ?? "endpoint",
					...pack([event])
				});
			}
			return hits;
		}
	},
	{
		id: "END-003",
		title: "Mass encrypted filenames",
		description: "Twelve or more encryption-style filenames appear on one host inside five minutes.",
		severity: "critical",
		mitre: "T1486",
		mitreName: "Data encrypted for impact",
		tactic: "Impact",
		domain: "Endpoint",
		run: (events) => {
			const files = events.filter((e) => e.action === "file.rename" || (e.cmdline ? LOCKED.test(e.cmdline) : false));
			const hits = [];
			for (const [host, group] of groupBy(files, (e) => e.host ?? "unknown")) {
				const window = densest(group, 3e5);
				if (window.length < 12) continue;
				hits.push({
					title: `Encryption-style files on ${host}`,
					summary: `${window.length} files with ransomware-style extensions were written on ${host} inside five minutes.`,
					entity: host,
					...pack(window)
				});
			}
			return hits;
		}
	},
	{
		id: "NET-001",
		title: "Port scan",
		description: "One source touches twelve or more ports on a host inside five minutes.",
		severity: "medium",
		mitre: "T1046",
		mitreName: "Network service discovery",
		tactic: "Discovery",
		domain: "Network",
		run: (events) => {
			const conns = events.filter((e) => e.kind === "network" && e.srcIp && e.dstPort);
			const hits = [];
			for (const [ip, group] of groupBy(conns, (e) => e.srcIp)) {
				const window = densest(group, 3e5);
				const ports = uniq(window.map((e) => e.dstPort ? String(e.dstPort) : void 0));
				if (ports.length < 12) continue;
				const targets = uniq(window.map((e) => e.dstIp));
				hits.push({
					title: `Port scan from ${ip}`,
					summary: `${ip} connected to ${ports.length} ports across ${targets.length} host${targets.length === 1 ? "" : "s"} inside five minutes.`,
					entity: ip,
					...pack(window)
				});
			}
			return hits;
		}
	},
	{
		id: "NET-002",
		title: "Regular beacon",
		description: "Six or more connections to the same destination, 20–180 seconds apart, with very low jitter.",
		severity: "high",
		mitre: "T1071",
		mitreName: "Application layer protocol",
		tactic: "Command and Control",
		domain: "Network",
		run: (events) => {
			const conns = events.filter((e) => e.kind === "network" && e.srcIp && e.dstIp && e.dstPort);
			const hits = [];
			for (const [pair, group] of groupBy(conns, (e) => `${e.srcIp}|${e.dstIp}|${e.dstPort}`)) {
				const stats = beacon$1(group);
				if (!stats) continue;
				const [src, dst, port] = pair.split("|");
				hits.push({
					title: `Beacon ${src} → ${dst}`,
					summary: `${group.length} connections from ${src} to ${dst}:${port} about every ${Math.round(stats.mean)}s (jitter ${Math.round(stats.cv * 100)}%).`,
					entity: src,
					...pack(group)
				});
			}
			return hits;
		}
	},
	{
		id: "WEB-001",
		title: "Path traversal",
		description: "A request URL contains a directory traversal or a sensitive file path.",
		severity: "high",
		mitre: "T1190",
		mitreName: "Exploit public-facing application",
		tactic: "Initial Access",
		domain: "Web",
		run: (events) => {
			const hits = [];
			const grouped = groupBy(events.filter((e) => e.kind === "web" && e.url && TRAVERSAL.test(e.url)), (e) => e.srcIp ?? "unknown");
			for (const [ip, group] of grouped) hits.push({
				title: `Path traversal from ${ip}`,
				summary: `${group.length} request${group.length === 1 ? "" : "s"} from ${ip} tried to walk the filesystem (${group[0].url}).`,
				entity: ip,
				...pack(group)
			});
			return hits;
		}
	},
	{
		id: "WEB-002",
		title: "Web scanner",
		description: "The user agent matches a known scanner, or one address causes twelve or more 404s.",
		severity: "medium",
		mitre: "T1595",
		mitreName: "Active scanning",
		tactic: "Reconnaissance",
		domain: "Web",
		run: (events) => {
			const web = events.filter((e) => e.kind === "web" && e.srcIp);
			const hits = [];
			for (const [ip, group] of groupBy(web, (e) => e.srcIp)) {
				const scanner = group.filter((e) => e.userAgent && SCANNER.test(e.userAgent));
				const missing = group.filter((e) => e.status === 404);
				if (scanner.length === 0 && missing.length < 12) continue;
				const evidence = scanner.length > 0 ? scanner : missing;
				const why = scanner.length > 0 ? `user agent “${scanner[0].userAgent}”` : `${missing.length} responses were 404`;
				hits.push({
					title: `Scanner activity from ${ip}`,
					summary: `${ip} probed ${group[0].host ?? "the site"}: ${why}.`,
					entity: ip,
					...pack(evidence)
				});
			}
			return hits;
		}
	},
	{
		id: "WEB-003",
		title: "Script upload",
		description: "A successful POST writes a script under an upload or image path.",
		severity: "high",
		mitre: "T1505.003",
		mitreName: "Web shell",
		tactic: "Persistence",
		domain: "Web",
		run: (events) => {
			const hits = [];
			const grouped = groupBy(events.filter((e) => {
				if (e.kind !== "web" || e.method !== "POST" || !e.url || !e.status) return false;
				if (e.status < 200 || e.status >= 300) return false;
				return /\.(php|jsp|aspx|asp)(\?|$)/i.test(e.url) && /upload|images|tmp|shell/i.test(e.url);
			}), (e) => e.srcIp ?? "unknown");
			for (const [ip, group] of grouped) hits.push({
				title: `Script upload from ${ip}`,
				summary: `${ip} posted a script into an upload path (${group[0].url}) and the server returned ${group[0].status}.`,
				entity: ip,
				...pack(group)
			});
			return hits;
		}
	},
	{
		id: "DNS-001",
		title: "DNS tunnel pattern",
		description: "Eight or more unusually long or high-entropy queries from one host to the same zone.",
		severity: "medium",
		mitre: "T1071.004",
		mitreName: "DNS",
		tactic: "Command and Control",
		domain: "DNS",
		run: (events) => {
			const odd = events.filter((e) => {
				if (e.kind !== "dns" || !e.query) return false;
				const label = e.query.split(".")[0] ?? "";
				return label.length >= 30 || entropy(label) >= 3.5;
			});
			const hits = [];
			for (const [key, group] of groupBy(odd, (e) => `${e.srcIp}|${parentZone(e.query ?? "")}`)) {
				if (group.length < 8) continue;
				const [src, zone] = key.split("|");
				hits.push({
					title: `Odd DNS to ${zone}`,
					summary: `${src} issued ${group.length} long or high-entropy queries under ${zone}.`,
					entity: src,
					...pack(group, [`domain:${zone}`])
				});
			}
			return hits;
		}
	}
];
var RULE_INFO = RULES.map(({ run: _run, ...info }) => info);
function severityRank(severity) {
	if (severity === "critical") return 4;
	if (severity === "high") return 3;
	if (severity === "medium") return 2;
	return 1;
}
var PLAYBOOK = {
	"AUTH-001": ["Block the source address at the edge", "Reset any real account that was targeted"],
	"AUTH-002": ["Reset every account named in the spray", "Tighten lockout on the exposed service"],
	"AUTH-003": ["Disable the account that succeeded until the owner confirms it", "Revoke that account’s active sessions"],
	"AUTH-004": ["Confirm the privileged login with the owner out of band", "Review what the account did in the following hour"],
	"AUTH-005": ["Block the intel-listed address", "Reset the credential even if the time looks familiar"],
	"END-001": ["Isolate the host that ran encoded PowerShell", "Save the full command line before reimaging"],
	"END-002": ["Isolate the host. Shadow-copy deletion often comes before ransomware", "Confirm backups are offline and restorable"],
	"END-003": ["Isolate the host and stop the writing process", "Recover from a known-good backup"],
	"NET-001": ["Block the scanner if it is outside the lab", "Check whether the ports it found should be open"],
	"NET-002": ["Block the beacon destination", "Look for persistence that would restart the callback"],
	"WEB-001": ["Disable the parameter that accepted traversal", "Look in the web root for unexpected files"],
	"WEB-002": ["Rate-limit or block the scanner", "Read which requests returned something other than a miss"],
	"WEB-003": ["Remove the uploaded script and close the upload path", "Rotate secrets that lived on that server"],
	"DNS-001": ["Block the parent zone at the resolver", "Find the process that issued the queries"]
};
var WINDOW_MS = 216e5;
function shareKey(a, b) {
	const keys = new Set(a.keys);
	return b.keys.some((key) => keys.has(key));
}
function hypothesis(alerts) {
	const ids = new Set(alerts.map((a) => a.ruleId));
	const parts = [];
	if (ids.has("AUTH-001") || ids.has("AUTH-002")) parts.push("Authentication failures clustered from one source, which fits password guessing or spraying.");
	if (ids.has("AUTH-003") || ids.has("AUTH-005")) parts.push("A login then succeeded, so treat that password as compromised.");
	if (ids.has("AUTH-004")) parts.push("A privileged account authenticated in the overnight window.");
	if (ids.has("END-001")) parts.push("A host ran encoded PowerShell, a common way to hide a payload.");
	if (ids.has("END-002") || ids.has("END-003")) parts.push("Shadow-copy deletion or a burst of encrypted filenames suggests an impact stage, not just recon.");
	if (ids.has("NET-002")) parts.push("Outbound connections left on a steady timer, which fits a beacon more than browsing.");
	if (ids.has("DNS-001")) parts.push("DNS queries carried unusually long labels, a pattern used to hide data in names.");
	if (ids.has("WEB-001") || ids.has("WEB-002") || ids.has("WEB-003")) parts.push("The site saw scanner traffic, path traversal, or a script upload.");
	if (ids.has("NET-001")) parts.push("One source touched many ports in a short window.");
	if (parts.length === 0) return "The alerts in this case do not form a longer story yet. Read the evidence before escalating.";
	return parts.join(" ");
}
function lead(alerts) {
	const ids = new Set(alerts.map((a) => a.ruleId));
	if (ids.has("END-002") || ids.has("END-003")) return "Treat this as a probable intrusion with destructive follow-on. Isolate first, then preserve logs, then reset every credential on the timeline.";
	if (ids.has("WEB-003") || ids.has("AUTH-003") || ids.has("AUTH-005")) return "Something succeeded. Contain the account or server, then hunt for what it did next.";
	if (ids.has("NET-002") || ids.has("DNS-001")) return "This looks like command-and-control. Block the channel and inspect the host that started it.";
	return "Triage the evidence, confirm it is not a lab exercise you already expected, and work the checklist.";
}
function correlate(events, alerts, edits) {
	const parent = alerts.map((_, i) => i);
	const find = (i) => {
		let p = i;
		while (parent[p] !== p) p = parent[p];
		return p;
	};
	const union = (i, j) => {
		const a = find(i);
		const b = find(j);
		if (a !== b) parent[b] = a;
	};
	for (let i = 0; i < alerts.length; i++) for (let j = i + 1; j < alerts.length; j++) if (Math.abs(Date.parse(alerts[i].ts) - Date.parse(alerts[j].ts)) <= WINDOW_MS && shareKey(alerts[i], alerts[j])) union(i, j);
	const groups = /* @__PURE__ */ new Map();
	alerts.forEach((alert, index) => {
		const root = find(index);
		const bucket = groups.get(root);
		if (bucket) bucket.push(alert);
		else groups.set(root, [alert]);
	});
	const byId = new Map(events.map((event) => [event.id, event]));
	const editById = new Map(edits.map((edit) => [edit.id, edit]));
	const cases = [];
	for (const group of groups.values()) {
		const ranked = [...group].sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || b.evidenceCount - a.evidenceCount);
		const top = ranked[0];
		const keys = /* @__PURE__ */ new Set();
		const alertIds = [];
		for (const alert of group) {
			alertIds.push(alert.id);
			for (const key of alert.keys) keys.add(key);
		}
		const id = `CASE-${shortHash([...keys].sort().join("|")).slice(0, 6).toUpperCase()}`;
		const eventIds = [];
		const seen = /* @__PURE__ */ new Set();
		for (const event of events) {
			if (seen.has(event.id)) continue;
			if (!eventKeys(event).some((key) => keys.has(key))) continue;
			seen.add(event.id);
			eventIds.push(event.id);
		}
		eventIds.sort((a, b) => (byId.get(a)?.ts ?? "").localeCompare(byId.get(b)?.ts ?? ""));
		const labels = [];
		const seenLabel = /* @__PURE__ */ new Set();
		for (const alert of ranked) for (const label of PLAYBOOK[alert.ruleId] ?? []) {
			if (seenLabel.has(label)) continue;
			seenLabel.add(label);
			labels.push(label);
		}
		const edit = editById.get(id);
		const done = new Set(edit?.done ?? []);
		const checklist = labels.map((label) => {
			const checkId = shortHash(label).slice(0, 6);
			return {
				id: checkId,
				label,
				done: done.has(checkId)
			};
		});
		cases.push({
			id,
			title: top.title,
			severity: top.severity,
			status: edit?.status ?? "new",
			ts: group.map((a) => a.ts).sort()[0] ?? top.ts,
			summary: lead(group),
			hypothesis: hypothesis(group),
			alertIds,
			eventIds,
			checklist,
			notes: edit?.notes ?? ""
		});
	}
	return cases.sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || a.ts.localeCompare(b.ts));
}
function entitiesFor(caseFile, events) {
	const related = events.filter((event) => caseFile.eventIds.includes(event.id));
	const ips = /* @__PURE__ */ new Set();
	const users = /* @__PURE__ */ new Set();
	const hosts = /* @__PURE__ */ new Set();
	for (const event of related) {
		if (event.srcIp) ips.add(event.srcIp);
		if (event.dstIp) ips.add(event.dstIp);
		if (event.user) users.add(event.user);
		if (event.host) hosts.add(event.host);
	}
	return {
		ips: [...ips].map((ip) => ({
			ip,
			asset: assetByIp(ip),
			intel: intelFor(ip)
		})),
		users: [...users].map((user) => ({
			user,
			directory: directoryUser(user)
		})),
		hosts: [...hosts].map((host) => ({
			host,
			asset: assetByHost(host)
		}))
	};
}
function statusLabel(status) {
	if (status === "investigating") return "Investigating";
	if (status === "contained") return "Contained";
	if (status === "closed") return "Closed";
	return "New";
}
var MONTHS$1 = {
	Jan: 0,
	Feb: 1,
	Mar: 2,
	Apr: 3,
	May: 4,
	Jun: 5,
	Jul: 6,
	Aug: 7,
	Sep: 8,
	Oct: 9,
	Nov: 10,
	Dec: 11
};
var SYSLOG = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})\s+(\S+)\s+([^:]+):\s+(.*)$/;
var SSH_FAIL = /^Failed password for (?:invalid user )?(\S+) from (\S+) port (\d+)/;
var SSH_OK = /^Accepted password for (\S+) from (\S+) port (\d+)/;
var APACHE = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+) [^"]*" (\d+) \S+ "[^"]*" "([^"]*)"/;
var ZEEK = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z) (\S+) (\d+\.\d+\.\d+\.\d+) (\d+) (\d+\.\d+\.\d+\.\d+) (\d+) (tcp|udp)$/;
var DNS = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z),dns,([^,\s]+),([^,\s]+),(\S+)\s*$/;
var MAX_LINES = 4e3;
function iso(ms) {
	return new Date(ms).toISOString().replace(".000Z", "Z");
}
function eventId(line, raw) {
	return `EV-${shortHash(`${line}|${raw}`)}`;
}
function syslogMs(ctx, mon, day, hh, mm, ss) {
	const month = MONTHS$1[mon];
	return Date.UTC(ctx.year, month, Number(day), Number(hh), Number(mm), Number(ss));
}
function apacheMs(stamp) {
	const m = /^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/.exec(stamp);
	if (!m) return null;
	const month = MONTHS$1[m[2]];
	if (month === void 0) return null;
	return Date.UTC(Number(m[3]), month, Number(m[1]), Number(m[4]), Number(m[5]), Number(m[6])) - (m[7][0] === "-" ? -1 : 1) * ((Number(m[7].slice(1, 3)) * 60 + Number(m[7].slice(3, 5))) * 6e4);
}
function base(ctxLine, partial) {
	return {
		id: eventId(ctxLine.line, ctxLine.raw),
		line: ctxLine.line,
		raw: ctxLine.raw,
		...partial
	};
}
function parseSyslog(ctx, lineNo, raw, m) {
	const host = m[6];
	const msg = m[8];
	const ts = iso(syslogMs(ctx, m[1], m[2], m[3], m[4], m[5]));
	const fail = SSH_FAIL.exec(msg);
	if (fail) return base({
		line: lineNo,
		raw
	}, {
		ts,
		kind: "auth",
		action: "ssh.login.failed",
		outcome: "failure",
		srcIp: fail[2],
		srcPort: Number(fail[3]),
		dstPort: 22,
		user: bareUser(fail[1]),
		host,
		message: `Failed SSH password for ${bareUser(fail[1])} from ${fail[2]}`
	});
	const ok = SSH_OK.exec(msg);
	if (ok) return base({
		line: lineNo,
		raw
	}, {
		ts,
		kind: "auth",
		action: "ssh.login.success",
		outcome: "success",
		srcIp: ok[2],
		srcPort: Number(ok[3]),
		dstPort: 22,
		user: bareUser(ok[1]),
		host,
		message: `Accepted SSH password for ${bareUser(ok[1])} from ${ok[2]}`
	});
	return null;
}
function parseApache(ctx, lineNo, raw, m) {
	const tsMs = apacheMs(m[2]);
	if (tsMs === null) return null;
	const host = ctx.host;
	const asset = assetByHost(host);
	const status = Number(m[5]);
	const method = m[3];
	const url = m[4];
	return base({
		line: lineNo,
		raw
	}, {
		ts: iso(tsMs),
		kind: "web",
		action: "http.request",
		outcome: status >= 400 ? "failure" : "success",
		srcIp: m[1],
		dstIp: asset?.ip,
		dstPort: 443,
		host,
		method,
		url,
		status,
		userAgent: m[6],
		message: `${method} ${url} → ${status}`
	});
}
function parseJson(lineNo, raw) {
	let data;
	try {
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object") return null;
		data = parsed;
	} catch {
		return null;
	}
	const created = data.TimeCreated;
	if (typeof created !== "string") return null;
	const tsMs = Date.parse(created);
	if (Number.isNaN(tsMs)) return null;
	const ts = iso(tsMs);
	const host = typeof data.Computer === "string" ? data.Computer : void 0;
	const user = typeof data.User === "string" ? bareUser(data.User) : void 0;
	const image = typeof data.Image === "string" ? data.Image : void 0;
	const cmdline = typeof data.CommandLine === "string" ? data.CommandLine : void 0;
	const target = typeof data.TargetFilename === "string" ? data.TargetFilename : void 0;
	const process = image ? image.split(/[/\\]/).pop() : void 0;
	if (target) {
		const locked = /\.(locked|encrypted|crypt|ryk)$/i.test(target);
		return base({
			line: lineNo,
			raw
		}, {
			ts,
			kind: "endpoint",
			action: locked ? "file.rename" : "file.write",
			outcome: "unknown",
			user,
			host,
			process,
			cmdline: target,
			message: `${locked ? "Encrypted-style file" : "File write"} ${target}`
		});
	}
	if (image || cmdline) return base({
		line: lineNo,
		raw
	}, {
		ts,
		kind: "endpoint",
		action: "process.start",
		outcome: "unknown",
		user,
		host,
		process,
		cmdline: cmdline ?? image,
		message: `Process ${process ?? "unknown"}${cmdline ? `: ${cmdline}` : ""}`
	});
	return null;
}
function parseZeek(lineNo, raw, m) {
	return base({
		line: lineNo,
		raw
	}, {
		ts: m[1],
		kind: "network",
		action: "conn",
		outcome: "unknown",
		srcIp: m[3],
		srcPort: Number(m[4]),
		dstIp: m[5],
		dstPort: Number(m[6]),
		message: `${m[7].toUpperCase()} ${m[3]}:${m[4]} → ${m[5]}:${m[6]}`
	});
}
function parseDns(lineNo, raw, m) {
	return base({
		line: lineNo,
		raw
	}, {
		ts: m[1],
		kind: "dns",
		action: "dns.query",
		outcome: "unknown",
		srcIp: m[2],
		dstIp: m[3],
		dstPort: 53,
		query: m[4].replace(/\.$/, ""),
		message: `DNS query ${m[4].replace(/\.$/, "")}`
	});
}
function parseLogs(raw) {
	const lines = raw.split(/\r?\n/);
	const ctx = { year: 2027 };
	const events = [];
	const errors = [];
	let considered = 0;
	for (let i = 0; i < lines.length; i++) {
		const text = lines[i].trim();
		if (!text) continue;
		if (text.startsWith("#")) {
			const host = /^#\s*host\s+(\S+)/i.exec(text);
			if (host) ctx.host = host[1];
			const year = /^#\s*year\s+(\d{4})/i.exec(text);
			if (year) ctx.year = Number(year[1]);
			continue;
		}
		considered += 1;
		if (considered > MAX_LINES) {
			errors.push({
				line: i + 1,
				text: "Stopped after 4000 log lines."
			});
			break;
		}
		let event = null;
		if (text.startsWith("{")) event = parseJson(i + 1, text);
		else {
			const dns = DNS.exec(text);
			if (dns) event = parseDns(i + 1, text, dns);
			else {
				const zeek = ZEEK.exec(text);
				if (zeek) event = parseZeek(i + 1, text, zeek);
				else {
					const apache = APACHE.exec(text);
					if (apache) event = parseApache(ctx, i + 1, text, apache);
					else {
						const sys = SYSLOG.exec(text);
						if (sys) event = parseSyslog(ctx, i + 1, text, sys);
					}
				}
			}
		}
		if (!event) {
			errors.push({
				line: i + 1,
				text: text.slice(0, 180)
			});
			continue;
		}
		events.push(event);
	}
	events.sort((a, b) => a.ts.localeCompare(b.ts) || a.line - b.line);
	return {
		events,
		errors,
		lineCount: considered
	};
}
function toAlert(ruleId, hit, meta) {
	return {
		id: `AL-${shortHash(`${ruleId}|${hit.entity}|${hit.ts}|${hit.summary}`)}`,
		ruleId,
		title: hit.title,
		summary: hit.summary,
		severity: meta.severity,
		mitre: meta.mitre,
		mitreName: meta.mitreName,
		tactic: meta.tactic,
		domain: meta.domain,
		entity: hit.entity,
		ts: hit.ts,
		keys: hit.keys,
		evidenceIds: hit.evidence.map((event) => event.id),
		evidenceCount: hit.evidenceCount
	};
}
function analyze(raw, disabled, edits) {
	const parsed = parseLogs(raw);
	const off = new Set(disabled);
	const alerts = [];
	for (const rule of RULES) {
		if (off.has(rule.id)) continue;
		for (const hit of rule.run(parsed.events)) alerts.push(toAlert(rule.id, hit, {
			severity: rule.severity,
			mitre: rule.mitre,
			mitreName: rule.mitreName,
			tactic: rule.tactic,
			domain: rule.domain
		}));
	}
	alerts.sort((a, b) => a.ts.localeCompare(b.ts) || a.ruleId.localeCompare(b.ruleId));
	const cases = correlate(parsed.events, alerts, edits);
	return {
		events: parsed.events,
		parseErrors: parsed.errors,
		alerts,
		cases,
		lineCount: parsed.lineCount
	};
}
function sshFail$1(hms, user, ip, port) {
	return `Jan 12 ${hms} ssh-gw sshd[${2e3 + port}]: Failed password for ${user} from ${ip} port ${port} ssh2`;
}
function sshOk$1(hms, user, ip, port, day = "12") {
	return `Jan ${day} ${hms} ssh-gw sshd[${3e3 + port}]: Accepted password for ${user} from ${ip} port ${port} ssh2`;
}
function zeek$1(ts, src, sport, dst, dport) {
	return `${ts} C${sport} ${src} ${sport} ${dst} ${dport} tcp`;
}
function dns$1(ts, src, query) {
	return `${ts},dns,${src},8.8.8.8,${query}`;
}
function proc$1(ts, host, user, image, command) {
	return JSON.stringify({
		TimeCreated: ts,
		EventID: 1,
		Computer: host,
		User: `FINANCE\\${user}`,
		Image: image,
		CommandLine: command
	});
}
function locked$1(ts, host, user, file) {
	return JSON.stringify({
		TimeCreated: ts,
		EventID: 11,
		Computer: host,
		User: `FINANCE\\${user}`,
		Image: "C:\\\\Windows\\\\System32\\\\cmd.exe",
		TargetFilename: file
	});
}
function apache$1(ip, stamp, method, url, status, ua) {
	return `${ip} - - [${stamp}] "${method} ${url} HTTP/1.1" ${status} 420 "-" "${ua}"`;
}
var ATTACK = "198.51.100.23";
var C2$1 = "198.51.100.77";
var SCAN$1 = "203.0.113.50";
var SLOW = "203.0.113.90";
var OFFICE$1 = "10.4.0.8";
var BASTION = "10.4.1.12";
var WEB$1 = "10.4.8.20";
var FIN$1 = "10.4.20.14";
var HR$1 = "10.4.20.22";
var bastionFails = [
	"root",
	"admin",
	"ubuntu",
	"oracle",
	"guest",
	"test",
	"backup",
	"j.okonkwo"
].map((user, i) => sshFail$1(`03:${String(41 + Math.floor(i / 2)).padStart(2, "0")}:${String(5 + i % 2 * 25).padStart(2, "0")}`, user, ATTACK, 51e3 + i));
var lockedFiles = Array.from({ length: 14 }, (_, i) => {
	return locked$1(`2027-01-12T03:54:${String(i * 2).padStart(2, "0")}Z`, "WS-FIN-14", "j.okonkwo", `C:\\\\Users\\\\j.okonkwo\\\\Documents\\\\q1-pack-${i}.locked`);
});
var beacon = Array.from({ length: 8 }, (_, i) => zeek$1(`2027-01-12T03:${String(50 + i).padStart(2, "0")}:00Z`, FIN$1, 49e3 + i, C2$1, 443));
var scanLines = [
	21,
	22,
	25,
	80,
	443,
	445,
	1433,
	3306,
	3389,
	5432,
	5900,
	6379,
	8080,
	8443,
	9200
].map((port, i) => {
	return zeek$1(`2027-01-13T14:02:${String(i * 3).padStart(2, "0")}Z`, SCAN$1, 4e4 + i, WEB$1, port);
});
var slowBeacon = Array.from({ length: 8 }, (_, i) => {
	const minute = 2 + Math.floor(i * 45 / 60);
	const second = String(i * 45 % 60).padStart(2, "0");
	return zeek$1(`2027-01-14T11:${String(minute).padStart(2, "0")}:${second}Z`, HR$1, 47e3 + i, SLOW, 443);
});
var tunnel = Array.from({ length: 8 }, (_, i) => {
	const label = `a8f3c1d09e7b4a6c${i}d2f1e0ab93c4d5e`;
	return dns$1(`2027-01-14T11:04:${String(i * 4).padStart(2, "0")}Z`, HR$1, `${label}.cdn-sync.example.net`);
});
var bastion = [
	"# Bastion night — synthetic lab capture",
	sshOk$1("03:05:11", "m.adebayo", OFFICE$1, 51200),
	...bastionFails,
	sshOk$1("03:49:12", "j.okonkwo", ATTACK, 51402),
	zeek$1("2027-01-12T03:50:05Z", BASTION, 49122, FIN$1, 22),
	proc$1("2027-01-12T03:51:18Z", "WS-FIN-14", "j.okonkwo", "C:\\\\Windows\\\\System32\\\\WindowsPowerShell\\\\v1.0\\\\powershell.exe", "powershell.exe -nop -w hidden -enc SQBFAFgA"),
	dns$1("2027-01-12T03:52:02Z", FIN$1, "outlook.office.com"),
	proc$1("2027-01-12T03:53:40Z", "WS-FIN-14", "j.okonkwo", "C:\\\\Windows\\\\System32\\\\vssadmin.exe", "vssadmin delete shadows /all /quiet"),
	...lockedFiles,
	...beacon
].join("\n");
var storefront = [
	"# Storefront probe — synthetic lab capture",
	"# host web-01",
	...scanLines,
	apache$1(OFFICE$1, "13/Jan/2027:14:04:10 +0000", "GET", "/", 200, "Mozilla/5.0"),
	apache$1(SCAN$1, "13/Jan/2027:14:05:01 +0000", "GET", "/robots.txt", 404, "Nikto/2.5.0"),
	apache$1(SCAN$1, "13/Jan/2027:14:05:06 +0000", "GET", "/admin", 401, "Nikto/2.5.0"),
	apache$1(SCAN$1, "13/Jan/2027:14:05:22 +0000", "GET", "/admin/config.php?file=../../../../etc/passwd", 200, "Nikto/2.5.0"),
	apache$1(SCAN$1, "13/Jan/2027:14:06:02 +0000", "POST", "/uploads/img/shell.php", 200, "Mozilla/5.0")
].join("\n");
var channel = [
	"# Slow channel — synthetic lab capture",
	...slowBeacon,
	...tunnel,
	dns$1("2027-01-14T11:06:00Z", HR$1, "intranet.example.net")
].join("\n");
var quiet = [
	"# Quiet Monday — synthetic lab capture, should stay quiet",
	"# host web-01",
	sshOk$1("09:05:02", "a.khan", OFFICE$1, 52001, "14"),
	sshOk$1("09:12:18", "l.nunez", OFFICE$1, 52002, "14"),
	sshFail$1("09:14:01", "m.adebayo", OFFICE$1, 52010).replace("Jan 12", "Jan 14"),
	sshFail$1("09:14:20", "m.adebayo", OFFICE$1, 52011).replace("Jan 12", "Jan 14"),
	sshOk$1("09:14:44", "m.adebayo", OFFICE$1, 52012, "14"),
	apache$1(OFFICE$1, "14/Jan/2027:09:20:01 +0000", "GET", "/", 200, "Mozilla/5.0"),
	apache$1(OFFICE$1, "14/Jan/2027:09:21:40 +0000", "GET", "/finance", 200, "Mozilla/5.0"),
	apache$1(OFFICE$1, "14/Jan/2027:09:24:05 +0000", "GET", "/people", 200, "Mozilla/5.0"),
	dns$1("2027-01-14T09:15:00Z", FIN$1, "outlook.office.com"),
	dns$1("2027-01-14T09:16:12Z", HR$1, "intranet.example.net"),
	zeek$1("2027-01-14T09:18:00Z", FIN$1, 51500, WEB$1, 443),
	zeek$1("2027-01-14T09:18:11Z", FIN$1, 51501, WEB$1, 443),
	zeek$1("2027-01-14T09:22:40Z", FIN$1, 51502, WEB$1, 443),
	zeek$1("2027-01-14T09:31:05Z", FIN$1, 51503, WEB$1, 443)
].join("\n");
var scenarios = [
	{
		id: "bastion",
		name: "Bastion night",
		kicker: "Authentication + endpoint",
		blurb: "Guessed passwords, a login that sticks, then impact on a finance workstation.",
		raw: bastion
	},
	{
		id: "storefront",
		name: "Storefront probe",
		kicker: "Web + network",
		blurb: "A scan, a traversal, and a script posted into the upload folder.",
		raw: storefront
	},
	{
		id: "channel",
		name: "Slow channel",
		kicker: "DNS + beacon",
		blurb: "A steady callback and a run of oversized DNS labels from one laptop.",
		raw: channel
	},
	{
		id: "quiet",
		name: "Quiet Monday",
		kicker: "True negative",
		blurb: "Ordinary sign-ins, a typo, and browsing. This capture should not page anyone.",
		raw: quiet
	}
];
var defaultScenario = scenarios[0];
var defaultReport = {
	name: "",
	why: "I chose the advanced defensive project because Week 6 should show how a defender thinks, not just another scanner. I wanted a pipeline I could explain: raw logs become one schema, rules decide what is suspicious, and a person receives a case with evidence and a response.",
	learned: "Normalization matters more than any single rule, because SSH, Windows, and web logs do not agree until you force them into one shape. Thresholds need a time window. Beaconing is regular timing, not merely repeated connections. A quiet day has to be part of the test, or every rule looks clever.",
	challenges: "The beacon rule wanted to fire on ordinary retries, so it asks for six connections, a gap between 20 and 180 seconds, and very low jitter. The bastion and the workstation only joined into one case after the asset list linked a hostname to its address. Keeping Quiet Monday at zero alerts meant checking benign typos against every rule, not only the attack captures."
};
function editsFrom(analysis) {
	return analysis.cases.map((item) => ({
		id: item.id,
		status: item.status,
		notes: item.notes,
		done: item.checklist.filter((check) => check.done).map((check) => check.id)
	}));
}
function materialize(committed, sourceName, scenarioId, disabled, edits, selected, draft) {
	const analysis = analyze(committed, disabled, edits);
	const selectedCaseId = analysis.cases.some((item) => item.id === selected) ? selected : analysis.cases[0]?.id ?? null;
	return {
		...analysis,
		draft,
		committed,
		sourceName,
		scenarioId,
		disabledRules: disabled,
		caseEdits: editsFrom(analysis),
		selectedCaseId
	};
}
var seeded = materialize(defaultScenario.raw, defaultScenario.name, defaultScenario.id, [], [], null, defaultScenario.raw);
function patchEdit(edits, id, patch) {
	if (!edits.some((edit) => edit.id === id)) return [...edits, {
		id,
		status: "new",
		notes: "",
		done: [],
		...patch
	}];
	return edits.map((edit) => edit.id === id ? {
		...edit,
		...patch
	} : edit);
}
var useDesk = create()(persist((set, get) => ({
	...seeded,
	view: "floor",
	hunt: "",
	report: defaultReport,
	setView: (view) => set({ view }),
	setHunt: (hunt) => set({ hunt }),
	setDraft: (draft) => set({ draft }),
	loadScenario: (id) => {
		const scenario = scenarios.find((item) => item.id === id);
		if (!scenario) return;
		const state = get();
		set(materialize(scenario.raw, scenario.name, scenario.id, state.disabledRules, state.caseEdits, state.selectedCaseId, scenario.raw));
	},
	loadCapture: (name, raw) => {
		const state = get();
		set(materialize(raw, name, scenarios.find((item) => item.raw === raw && item.name === name)?.id ?? null, state.disabledRules, state.caseEdits, null, raw));
	},
	run: () => {
		const state = get();
		const matched = scenarios.find((item) => item.raw === state.draft);
		set(materialize(state.draft, matched?.name ?? "Custom capture", matched?.id ?? null, state.disabledRules, state.caseEdits, state.selectedCaseId, state.draft));
	},
	toggleRule: (id) => {
		const state = get();
		const disabled = state.disabledRules.includes(id) ? state.disabledRules.filter((ruleId) => ruleId !== id) : [...state.disabledRules, id];
		set(materialize(state.committed, state.sourceName, state.scenarioId, disabled, state.caseEdits, state.selectedCaseId, state.draft));
	},
	selectCase: (id) => set({
		selectedCaseId: id,
		view: "cases"
	}),
	setStatus: (id, status) => set((state) => ({
		cases: state.cases.map((item) => item.id === id ? {
			...item,
			status
		} : item),
		caseEdits: patchEdit(state.caseEdits, id, { status })
	})),
	setNotes: (id, notes) => set((state) => ({
		cases: state.cases.map((item) => item.id === id ? {
			...item,
			notes
		} : item),
		caseEdits: patchEdit(state.caseEdits, id, { notes })
	})),
	toggleCheck: (caseId, checkId) => set((state) => {
		const done = state.cases.find((item) => item.id === caseId)?.checklist.map((check) => check.id === checkId ? {
			...check,
			done: !check.done
		} : check) ?? [];
		return {
			cases: state.cases.map((item) => item.id === caseId ? {
				...item,
				checklist: done
			} : item),
			caseEdits: patchEdit(state.caseEdits, caseId, { done: done.filter((check) => check.done).map((check) => check.id) })
		};
	}),
	setReport: (patch) => set((state) => ({ report: {
		...state.report,
		...patch
	} })),
	resetLab: () => set(materialize(defaultScenario.raw, defaultScenario.name, defaultScenario.id, [], [], null, defaultScenario.raw))
}), {
	name: "meridian-desk",
	skipHydration: true,
	partialize: (state) => ({
		view: state.view,
		draft: state.draft,
		committed: state.committed,
		sourceName: state.sourceName,
		scenarioId: state.scenarioId,
		disabledRules: state.disabledRules,
		caseEdits: state.caseEdits,
		selectedCaseId: state.selectedCaseId,
		report: state.report
	}),
	onRehydrateStorage: () => (state) => {
		if (!state?.committed) return;
		useDesk.setState(materialize(state.committed, state.sourceName, state.scenarioId, state.disabledRules ?? [], state.caseEdits ?? [], state.selectedCaseId, state.draft || state.committed));
	}
}));
var MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
function fmtTime(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	const p = (n) => String(n).padStart(2, "0");
	return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}
function fmtStamp(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${fmtTime(iso)} UTC`;
}
function kindLabel(kind) {
	if (kind === "auth") return "Auth";
	if (kind === "endpoint") return "Endpoint";
	if (kind === "network") return "Network";
	if (kind === "web") return "Web";
	if (kind === "dns") return "DNS";
	return kind;
}
var TAG = {
	critical: "bg-signal text-surface",
	high: "bg-signal-soft text-signal",
	medium: "bg-amber-soft text-amber",
	low: "bg-ok-soft text-ok"
};
function SeverityTag({ severity }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex items-center px-2 py-1 font-mono text-xs uppercase tracking-wider ${TAG[severity]}`,
		children: severity
	});
}
function Panel({ children, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: `border border-line bg-surface ${className}`,
		children
	});
}
function Meter({ value, max, tone }) {
	const width = `${max === 0 ? 0 : value / max * 100}%`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-2 bg-line",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `h-2 ${tone === "critical" || tone === "high" ? "bg-signal" : tone === "medium" ? "bg-amber" : "bg-ok"}`,
			style: { width }
		})
	});
}
var STATUSES = [
	"new",
	"investigating",
	"contained",
	"closed"
];
function Cases() {
	const cases = useDesk((s) => s.cases);
	const alerts = useDesk((s) => s.alerts);
	const events = useDesk((s) => s.events);
	const selectedCaseId = useDesk((s) => s.selectedCaseId);
	const selectCase = useDesk((s) => s.selectCase);
	const setStatus = useDesk((s) => s.setStatus);
	const setNotes = useDesk((s) => s.setNotes);
	const toggleCheck = useDesk((s) => s.toggleCheck);
	const [mobileDetail, setMobileDetail] = (0, import_react.useState)(false);
	const [showAll, setShowAll] = (0, import_react.useState)(false);
	const selected = cases.find((item) => item.id === selectedCaseId) ?? cases[0];
	const byId = new Map(events.map((event) => [event.id, event]));
	const byAlert = new Map(alerts.map((alert) => [alert.id, alert]));
	if (!selected) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-mono text-xs uppercase tracking-widest text-muted",
			children: "Cases"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-1 text-3xl font-medium tracking-tight",
			children: "No case file"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "This capture did not trip a rule. Load Bastion night if you want a full investigation."
		})
	] });
	const timeline = selected.eventIds.map((id) => byId.get(id)).filter((event) => event !== void 0);
	const visible = showAll ? timeline : timeline.slice(0, 18);
	const entities = entitiesFor(selected, events);
	const caseAlerts = selected.alertIds.map((id) => byAlert.get(id)).filter((alert) => alert !== void 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: mobileDetail ? "max-lg:hidden" : "",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs uppercase tracking-widest text-muted",
				children: "Cases"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 text-3xl font-medium tracking-tight",
				children: "Investigation"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[18rem_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `flex flex-col gap-2 ${mobileDetail ? "max-lg:hidden" : ""}`,
				children: cases.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						selectCase(item.id);
						setMobileDetail(true);
						setShowAll(false);
					},
					className: `w-full border p-3 text-left ${item.id === selected.id ? "border-signal bg-signal-soft" : "border-line bg-surface"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeverityTag, { severity: item.severity }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs text-muted",
							children: statusLabel(item.status)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 block text-sm font-medium",
						children: item.title
					})]
				}) }, item.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: !mobileDetail ? "max-lg:hidden" : "",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMobileDetail(false),
					className: "mb-3 min-h-11 px-1 text-sm text-signal lg:hidden",
					children: "Back to cases"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "p-4 sm:p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeverityTag, { severity: selected.severity }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs text-muted",
									children: selected.id
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs text-muted",
									children: fmtStamp(selected.ts)
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 text-2xl font-medium tracking-tight",
							children: selected.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm",
							children: selected.summary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: selected.hypothesis
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: STATUSES.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setStatus(selected.id, status),
								className: `min-h-11 px-3 text-sm capitalize ${selected.status === status ? "bg-ink text-surface" : "border border-line"}`,
								children: statusLabel(status)
							}, status))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 grid gap-6 lg:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-medium uppercase tracking-wider text-muted",
									children: "Timeline"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-3 border-l border-line",
									children: visible.map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "relative pb-4 pl-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1.5 -left-1 size-2 bg-signal" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-mono text-xs text-muted",
												children: [
													fmtStamp(event.ts),
													" · ",
													kindLabel(event.kind)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm break-words",
												children: event.message
											})
										]
									}, event.id))
								}),
								timeline.length > 18 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowAll((value) => !value),
									className: "min-h-11 text-sm text-signal",
									children: showAll ? "Show less" : `Show all ${timeline.length} lines`
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-medium uppercase tracking-wider text-muted",
									children: "Alerts inside"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 flex flex-col gap-2",
									children: caseAlerts.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-xs text-muted",
												children: alert.ruleId
											}),
											" ",
											alert.title
										]
									}, alert.id))
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-medium uppercase tracking-wider text-muted",
									children: "Enrichment"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-2 flex flex-col gap-3",
									children: [entities.ips.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "border border-line p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-mono text-sm",
												children: item.ip
											}),
											item.asset && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-sm",
												children: [
													item.asset.hostname,
													" · ",
													item.asset.role,
													" · ",
													item.asset.owner,
													" · ",
													item.asset.criticality
												]
											}),
											item.intel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-sm text-signal",
												children: [
													item.intel.label,
													" · ",
													item.intel.confidence,
													" · ",
													item.intel.source
												]
											}),
											!item.asset && !item.intel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm text-muted",
												children: item.ip.startsWith("10.") ? "Internal, not in the inventory." : "External, not on the intel list."
											})
										]
									}, item.ip)), entities.users.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "border border-line p-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-mono",
											children: item.user
										}), item.directory ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1",
											children: [
												item.directory.name,
												", ",
												item.directory.title,
												item.directory.privileged ? " · privileged" : ""
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-muted",
											children: "Not in the lab directory. May be a guessed name."
										})]
									}, item.user))]
								})] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-6 text-sm font-medium uppercase tracking-wider text-muted",
							children: "Response"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col",
							children: selected.checklist.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": check.done,
								onClick: () => toggleCheck(selected.id, check.id),
								className: "flex min-h-11 w-full items-start gap-3 py-2 text-left text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `mt-0.5 grid size-5 shrink-0 place-items-center border ${check.done ? "border-ok bg-ok text-surface" : "border-line"}`,
									"aria-hidden": "true",
									children: check.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "size-3",
										strokeWidth: 2.5
									}) : null
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: check.done ? "text-muted line-through" : "",
									children: check.label
								})]
							}) }, check.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mt-4 block text-sm font-medium",
							htmlFor: "case-notes",
							children: "Analyst notes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "case-notes",
							value: selected.notes,
							onChange: (event) => setNotes(selected.id, event.target.value),
							rows: 4,
							placeholder: "What you confirmed, who you called, what you blocked.",
							className: "mt-2 w-full border border-line bg-bg p-3 text-sm"
						})
					]
				})]
			})]
		})]
	});
}
function Floor() {
	const events = useDesk((s) => s.events);
	const alerts = useDesk((s) => s.alerts);
	const cases = useDesk((s) => s.cases);
	const lineCount = useDesk((s) => s.lineCount);
	const disabled = useDesk((s) => s.disabledRules);
	const scenarioId = useDesk((s) => s.scenarioId);
	const loadScenario = useDesk((s) => s.loadScenario);
	const selectCase = useDesk((s) => s.selectCase);
	const resetLab = useDesk((s) => s.resetLab);
	const setView = useDesk((s) => s.setView);
	const armed = RULE_INFO.length - disabled.length;
	const fired = RULE_INFO.map((rule) => ({
		...rule,
		n: alerts.filter((alert) => alert.ruleId === rule.id).length
	})).filter((rule) => rule.n > 0);
	const max = Math.max(...fired.map((rule) => rule.n), 1);
	const steps = [
		{
			label: "Lines",
			value: lineCount
		},
		{
			label: "Events",
			value: events.length
		},
		{
			label: "Rules armed",
			value: armed
		},
		{
			label: "Alerts",
			value: alerts.length
		},
		{
			label: "Cases",
			value: cases.length
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs uppercase tracking-widest text-muted",
						children: "Project 11 · defensive"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 text-3xl font-medium tracking-tight",
						children: "Detection desk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-sm text-muted",
						children: "Synthetic lab logs go in. Normalized events, detection rules, and a case file come out. Nothing here touches a network you do not own."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setView("lab"),
						className: "min-h-11 bg-signal px-4 text-sm font-medium text-surface",
						children: "Run an attack"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: resetLab,
						className: "min-h-11 border border-line bg-surface px-4 text-sm",
						children: "Reset to bastion night"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "grid gap-px border border-line bg-line sm:grid-cols-5",
				children: steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "bg-surface px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs uppercase tracking-wider text-muted",
						children: step.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-medium tabular-nums",
						children: step.value
					})]
				}, step.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[1.2fr_0.8fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-medium",
							children: "Lab captures"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Load one. The pipeline runs immediately."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 grid gap-3 sm:grid-cols-2",
							children: scenarios.map((scenario) => {
								const active = scenario.id === scenarioId;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => loadScenario(scenario.id),
									className: `flex h-full w-full flex-col border p-4 text-left ${active ? "border-signal bg-signal-soft" : "border-line bg-bg"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-xs uppercase tracking-wider text-muted",
											children: scenario.kicker
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 text-base font-medium",
											children: scenario.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-2 text-sm text-muted",
											children: scenario.blurb
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-3 text-sm",
											children: active ? "Loaded" : "Load capture"
										})
									]
								}) }, scenario.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-medium",
							children: "Open cases"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setView("cases"),
							className: "min-h-11 px-2 text-sm text-signal",
							children: "All cases"
						})]
					}), cases.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-muted",
						children: "No case on this capture. That is a result, not an empty page."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col",
						children: cases.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "border-t border-line",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => selectCase(item.id),
								className: "flex w-full flex-col gap-2 py-3 text-left",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeverityTag, { severity: item.severity }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-xs text-muted",
											children: item.id
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: item.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs text-muted",
										children: fmtStamp(item.ts)
									})
								]
							})
						}, item.id))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "What fired"
				}), fired.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "No rule fired. Quiet Monday is supposed to look like this."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-col gap-3",
					children: fired.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-baseline justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs text-muted",
									children: rule.id
								}),
								" ",
								rule.title
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums",
								children: rule.n
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: rule.n,
							max,
							tone: rule.severity
						})]
					}, rule.id))
				})]
			})
		]
	});
}
var KINDS = [
	"all",
	"auth",
	"endpoint",
	"network",
	"web",
	"dns"
];
function Hunt() {
	const events = useDesk((s) => s.events);
	const hunt = useDesk((s) => s.hunt);
	const setHunt = useDesk((s) => s.setHunt);
	const [kind, setKind] = (0, import_react.useState)("all");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const matches = (0, import_react.useMemo)(() => {
		const q = hunt.trim().toLowerCase();
		return events.filter((event) => {
			if (kind !== "all" && event.kind !== kind) return false;
			if (!q) return true;
			return [
				event.message,
				event.user,
				event.srcIp,
				event.dstIp,
				event.host,
				event.query,
				event.url,
				event.raw
			].filter(Boolean).join(" ").toLowerCase().includes(q);
		});
	}, [
		events,
		hunt,
		kind
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs uppercase tracking-widest text-muted",
					children: "Hunt"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium tracking-tight",
					children: "Normalized events"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Search the parsed capture by address, account, host, or a fragment of the raw line."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: hunt,
				onChange: (event) => setHunt(event.target.value),
				placeholder: "198.51.100.23 or j.okonkwo",
				"aria-label": "Search events",
				className: "min-h-11 w-full border border-line bg-surface px-3 text-sm"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto",
				children: KINDS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setKind(item),
					className: `min-h-11 shrink-0 px-3 text-sm capitalize ${kind === item ? "bg-ink text-surface" : "border border-line bg-surface"}`,
					children: item === "all" ? "All" : kindLabel(item)
				}, item))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					matches.length,
					" of ",
					events.length
				]
			}),
			matches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				className: "p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No event matches."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col border-t border-line",
				children: matches.slice(0, 80).map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "border-b border-line",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setOpenId(openId === event.id ? null : event.id),
						className: "flex w-full flex-col gap-1 py-3 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-xs text-muted",
							children: [
								fmtStamp(event.ts),
								" · ",
								kindLabel(event.kind),
								" · ",
								event.action
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm break-words",
							children: event.message
						})]
					}), openId === event.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pb-3 font-mono text-xs break-all text-muted",
						children: event.raw
					})]
				}, event.id))
			}),
			matches.length > 80 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Showing the first 80 matches. Narrow the search to see the rest."
			})
		]
	});
}
function sshFail(hms, user, ip, port, day = "12") {
	return `Jan ${day} ${hms} ssh-gw sshd[${2e3 + port}]: Failed password for ${user} from ${ip} port ${port} ssh2`;
}
function sshOk(hms, user, ip, port, day = "12") {
	return `Jan ${day} ${hms} ssh-gw sshd[${3e3 + port}]: Accepted password for ${user} from ${ip} port ${port} ssh2`;
}
function zeek(ts, src, sport, dst, dport) {
	return `${ts} C${sport} ${src} ${sport} ${dst} ${dport} tcp`;
}
function dns(ts, src, query) {
	return `${ts},dns,${src},8.8.8.8,${query}`;
}
function proc(ts, host, user, image, command) {
	return JSON.stringify({
		TimeCreated: ts,
		EventID: 1,
		Computer: host,
		User: `FINANCE\\${user}`,
		Image: image,
		CommandLine: command
	});
}
function locked(ts, file) {
	return JSON.stringify({
		TimeCreated: ts,
		EventID: 11,
		Computer: "WS-FIN-14",
		User: "FINANCE\\j.okonkwo",
		Image: "C:\\\\Windows\\\\System32\\\\cmd.exe",
		TargetFilename: file
	});
}
function apache(ip, stamp, method, url, status, ua) {
	return `${ip} - - [${stamp}] "${method} ${url} HTTP/1.1" ${status} 420 "-" "${ua}"`;
}
var HOSTILE = "198.51.100.23";
var C2 = "198.51.100.77";
var SCAN = "203.0.113.50";
var OFFICE = "10.4.0.8";
var FIN = "10.4.20.14";
var HR = "10.4.20.22";
var WEB = "10.4.8.20";
var chain = scenarios.find((item) => item.id === "bastion");
var attacks = [
	{
		id: "brute",
		name: "Password guessing",
		mitre: "T1110.001",
		blurb: "One address fails the same SSH account eight times in a minute.",
		expect: ["AUTH-001"],
		raw: Array.from({ length: 8 }, (_, i) => sshFail(`03:41:${String(i).padStart(2, "0")}`, "root", HOSTILE, 51e3 + i)).join("\n")
	},
	{
		id: "spray",
		name: "Password spray",
		mitre: "T1110.003",
		blurb: "One address tries one password against six different accounts.",
		expect: ["AUTH-002"],
		raw: [
			"root",
			"admin",
			"ubuntu",
			"oracle",
			"guest",
			"test"
		].map((user, i) => sshFail(`03:42:${String(i * 5).padStart(2, "0")}`, user, HOSTILE, 52e3 + i)).join("\n")
	},
	{
		id: "valid",
		name: "Login after failures",
		mitre: "T1078",
		blurb: "Five misses, then a success from an address on the lab intel list.",
		expect: ["AUTH-003", "AUTH-005"],
		raw: [...Array.from({ length: 5 }, (_, i) => sshFail(`03:10:${String(i * 8).padStart(2, "0")}`, "j.okonkwo", HOSTILE, 53e3 + i)), sshOk("03:12:00", "j.okonkwo", HOSTILE, 53020)].join("\n")
	},
	{
		id: "offhours",
		name: "Overnight privileged login",
		mitre: "T1078.003",
		blurb: "The backup service account signs in at 02:10 UTC.",
		expect: ["AUTH-004"],
		raw: sshOk("02:10:00", "svc-backup", OFFICE, 22)
	},
	{
		id: "powershell",
		name: "Encoded PowerShell",
		mitre: "T1059.001",
		blurb: "A finance workstation starts PowerShell with an encoded command.",
		expect: ["END-001"],
		raw: proc("2027-01-12T04:01:00Z", "WS-FIN-14", "j.okonkwo", "C:\\\\Windows\\\\System32\\\\WindowsPowerShell\\\\v1.0\\\\powershell.exe", "powershell.exe -nop -w hidden -enc SQBFAFgA")
	},
	{
		id: "shadow",
		name: "Shadow copy deletion",
		mitre: "T1490",
		blurb: "vssadmin deletes every volume shadow copy on the workstation.",
		expect: ["END-002"],
		raw: proc("2027-01-12T04:02:00Z", "WS-FIN-14", "j.okonkwo", "C:\\\\Windows\\\\System32\\\\vssadmin.exe", "vssadmin delete shadows /all /quiet")
	},
	{
		id: "encrypt",
		name: "Encryption-style filenames",
		mitre: "T1486",
		blurb: "Twelve documents are rewritten with a .locked extension in a few seconds.",
		expect: ["END-003"],
		raw: Array.from({ length: 12 }, (_, i) => locked(`2027-01-12T04:03:${String(i).padStart(2, "0")}Z`, `C:\\\\Users\\\\j.okonkwo\\\\Documents\\\\file-${i}.locked`)).join("\n")
	},
	{
		id: "scan",
		name: "Port scan",
		mitre: "T1046",
		blurb: "An external address touches twelve ports on the web server.",
		expect: ["NET-001"],
		raw: [
			21,
			22,
			25,
			80,
			443,
			445,
			3306,
			3389,
			5432,
			5900,
			8080,
			8443
		].map((port, i) => zeek(`2027-01-12T04:10:${String(i * 2).padStart(2, "0")}Z`, SCAN, 4e4 + i, WEB, port)).join("\n")
	},
	{
		id: "beacon",
		name: "Timed callback",
		mitre: "T1071",
		blurb: "The finance workstation calls the same address every 60 seconds.",
		expect: ["NET-002"],
		raw: Array.from({ length: 6 }, (_, i) => zeek(`2027-01-12T05:${String(i).padStart(2, "0")}:00Z`, FIN, 49e3 + i, C2, 443)).join("\n")
	},
	{
		id: "traversal",
		name: "Path traversal",
		mitre: "T1190",
		blurb: "A request asks the site to read /etc/passwd through a file parameter.",
		expect: ["WEB-001"],
		raw: ["# host web-01", apache(SCAN, "12/Jan/2027:06:01:00 +0000", "GET", "/download?file=../../../../etc/passwd", 200, "Mozilla/5.0")].join("\n")
	},
	{
		id: "scanner",
		name: "Web scanner",
		mitre: "T1595",
		blurb: "A request arrives with a Nikto user agent.",
		expect: ["WEB-002"],
		raw: ["# host web-01", apache(SCAN, "12/Jan/2027:06:02:00 +0000", "GET", "/robots.txt", 404, "Nikto/2.5.0")].join("\n")
	},
	{
		id: "webshell",
		name: "Script upload",
		mitre: "T1505.003",
		blurb: "A POST writes shell.php under the upload path and the server accepts it.",
		expect: ["WEB-003"],
		raw: ["# host web-01", apache(SCAN, "12/Jan/2027:06:03:00 +0000", "POST", "/uploads/img/shell.php", 200, "Mozilla/5.0")].join("\n")
	},
	{
		id: "dns",
		name: "Odd DNS labels",
		mitre: "T1071.004",
		blurb: "One laptop asks for eight unusually long names under the same zone.",
		expect: ["DNS-001"],
		raw: Array.from({ length: 8 }, (_, i) => {
			const label = `a8f3c1d09e7b4a6c8d2f1e0ab93c4${i}`;
			return dns(`2027-01-12T06:04:${String(i * 4).padStart(2, "0")}Z`, HR, `${label}.cdn-sync.example.net`);
		}).join("\n")
	},
	{
		id: "benign",
		name: "Ordinary morning",
		mitre: "None",
		blurb: "Two normal sign-ins and a typo. This must stay quiet.",
		expect: [],
		raw: [
			sshOk("09:05:02", "a.khan", OFFICE, 52001, "14"),
			sshFail("09:14:01", "m.adebayo", OFFICE, 52010, "14"),
			sshOk("09:14:44", "m.adebayo", OFFICE, 52012, "14")
		].join("\n")
	},
	{
		id: "chain",
		name: "Full intrusion chain",
		mitre: "Multi",
		blurb: "Guessing, a stolen login, endpoint impact, and a beacon, as one capture.",
		expect: [
			"AUTH-001",
			"AUTH-002",
			"AUTH-003",
			"AUTH-005",
			"END-001",
			"END-002",
			"END-003",
			"NET-002"
		],
		raw: chain?.raw ?? ""
	}
];
function Lab() {
	const disabled = useDesk((s) => s.disabledRules);
	const sourceName = useDesk((s) => s.sourceName);
	const alerts = useDesk((s) => s.alerts);
	const cases = useDesk((s) => s.cases);
	const loadCapture = useDesk((s) => s.loadCapture);
	const setView = useDesk((s) => s.setView);
	const board = (0, import_react.useMemo)(() => attacks.map((attack) => {
		const result = analyze(attack.raw, disabled, []);
		const fired = [...new Set(result.alerts.map((alert) => alert.ruleId))];
		const missed = attack.expect.filter((id) => !fired.includes(id));
		return {
			attack,
			fired,
			missed,
			extra: fired.filter((id) => !attack.expect.includes(id)),
			pass: missed.length === 0 && (attack.expect.length > 0 || fired.length === 0),
			events: result.events.length
		};
	}), [disabled]);
	const passed = board.filter((row) => row.pass).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs uppercase tracking-widest text-muted",
				children: "Project 12 · purple team"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 text-3xl font-medium tracking-tight",
				children: "Attack lab"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: "Each row is a controlled action inside the fake company. Run it and the desk checks whether the matching detection fired. Nothing here leaves the browser."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 font-mono text-xs text-muted",
				children: [
					passed,
					" of ",
					board.length,
					" techniques match the armed rules"
				]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "flex flex-col gap-3",
			children: board.map((row) => {
				const loaded = sourceName === row.attack.name;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "flex flex-col gap-3 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs text-muted",
									children: row.attack.mitre
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `px-2 py-1 font-mono text-xs uppercase tracking-wider ${row.pass ? "bg-ok-soft text-ok" : "bg-signal-soft text-signal"}`,
									children: row.pass ? "Caught" : "Miss"
								}),
								loaded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs text-muted",
									children: "In the pipeline"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-medium",
							children: row.attack.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: row.attack.blurb
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted",
									children: "Expect "
								}),
								row.attack.expect.length === 0 ? "no alert" : row.attack.expect.join(", "),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted",
									children: " · Saw "
								}),
								row.fired.length === 0 ? "nothing" : row.fired.join(", "),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [
										" · ",
										row.events,
										" events"
									]
								})
							]
						}),
						row.missed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-signal",
							children: [
								"Missing ",
								row.missed.join(", "),
								". It may be switched off under Rules."
							]
						}),
						row.extra.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-amber",
							children: [
								"Also fired ",
								row.extra.join(", "),
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => loadCapture(row.attack.name, row.attack.raw),
									className: "min-h-11 bg-signal px-4 text-sm font-medium text-surface",
									children: loaded ? "Run again" : "Run in the desk"
								}),
								loaded && cases.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setView("cases"),
									className: "min-h-11 border border-line bg-surface px-4 text-sm",
									children: "Open the case"
								}),
								loaded && cases.length === 0 && alerts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "self-center text-sm text-muted",
									children: "Pipeline is quiet, as intended."
								})
							]
						})
					]
				}) }, row.attack.id);
			})
		})]
	});
}
var FORMATS = [
	{
		name: "SSH syslog",
		sample: "Jan 12 03:41:05 ssh-gw sshd[12]: Failed password for root from 198.51.100.23 port 51000 ssh2"
	},
	{
		name: "Sysmon JSON",
		sample: "{\"TimeCreated\":\"2027-01-12T03:51:18Z\",\"EventID\":1,\"Computer\":\"WS-FIN-14\",\"User\":\"FINANCE\\\\j.okonkwo\",\"Image\":\"powershell.exe\",\"CommandLine\":\"powershell.exe -enc SQBF\"}"
	},
	{
		name: "Apache",
		sample: "203.0.113.50 - - [13/Jan/2027:14:05:01 +0000] \"GET /robots.txt HTTP/1.1\" 404 196 \"-\" \"Nikto/2.5.0\""
	},
	{
		name: "Conn",
		sample: "2027-01-12T03:50:00Z C1 10.4.20.14 49000 198.51.100.77 443 tcp"
	},
	{
		name: "DNS",
		sample: "2027-01-14T11:04:00Z,dns,10.4.20.22,8.8.8.8,longlabel.cdn-sync.example.net"
	}
];
function Ingest() {
	const draft = useDesk((s) => s.draft);
	const committed = useDesk((s) => s.committed);
	const setDraft = useDesk((s) => s.setDraft);
	const run = useDesk((s) => s.run);
	const loadScenario = useDesk((s) => s.loadScenario);
	const events = useDesk((s) => s.events);
	const errors = useDesk((s) => s.parseErrors);
	const lineCount = useDesk((s) => s.lineCount);
	const dirty = draft !== committed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs uppercase tracking-widest text-muted",
					children: "Ingest"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium tracking-tight",
					children: "Raw logs"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: [
						"Paste authorized lab lines, or load a capture. A leading ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: "# host web-01"
						}),
						" tells the parser which asset produced a web log. Year defaults to 2027."
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: scenarios.map((scenario) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => loadScenario(scenario.id),
					className: "min-h-11 border border-line bg-surface px-3 text-sm",
					children: scenario.name
				}, scenario.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value: draft,
				onChange: (event) => setDraft(event.target.value),
				spellCheck: false,
				"aria-label": "Raw log lines",
				className: "min-h-80 w-full bg-ink p-4 font-mono text-sm leading-relaxed text-surface placeholder:text-line"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: run,
					className: "min-h-11 bg-signal px-4 text-sm font-medium text-surface",
					children: "Run pipeline"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						dirty ? "Edits are not in the pipeline yet." : "Pipeline matches the editor.",
						" ",
						lineCount,
						" lines in,",
						" ",
						events.length,
						" events, ",
						errors.length,
						" skipped."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "Formats this desk reads"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-col gap-4",
					children: FORMATS.map((format) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: format.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 overflow-x-auto font-mono text-xs text-muted",
						children: format.sample
					})] }, format.name))
				})]
			}),
			errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "Skipped lines"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-2",
					children: errors.slice(0, 12).map((error) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "font-mono text-xs text-muted",
						children: [
							"Line ",
							error.line,
							": ",
							error.text
						]
					}, `${error.line}-${error.text}`))
				})]
			})
		]
	});
}
var FILTERS = [
	"all",
	"critical",
	"high",
	"medium",
	"low"
];
function Queue() {
	const alerts = useDesk((s) => s.alerts);
	const events = useDesk((s) => s.events);
	const cases = useDesk((s) => s.cases);
	const selectCase = useDesk((s) => s.selectCase);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const byId = new Map(events.map((event) => [event.id, event]));
	const shown = alerts.filter((alert) => filter === "all" || alert.severity === filter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs uppercase tracking-widest text-muted",
					children: "Queue"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium tracking-tight",
					children: "Alerts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "An alert is one rule, one entity, and the lines that convinced it. Cases group alerts that share a host, user, or address."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto",
				children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(item),
					className: `min-h-11 shrink-0 px-3 text-sm capitalize ${filter === item ? "bg-ink text-surface" : "border border-line bg-surface"}`,
					children: item
				}, item))
			}),
			shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				className: "p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Nothing in this slice of the queue."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-3",
				children: shown.map((alert) => {
					const open = openId === alert.id;
					const evidence = alert.evidenceIds.map((id) => byId.get(id)).filter((event) => event !== void 0);
					const parent = cases.find((item) => item.alertIds.includes(alert.id));
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setOpenId(open ? null : alert.id),
						className: "flex w-full flex-col gap-2 p-4 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeverityTag, { severity: alert.severity }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs",
										children: alert.ruleId
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs text-muted",
										children: alert.mitre
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-base font-medium",
								children: alert.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted",
								children: alert.summary
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-xs text-muted",
								children: [
									fmtStamp(alert.ts),
									" · ",
									alert.evidenceCount,
									" evidence line",
									alert.evidenceCount === 1 ? "" : "s"
								]
							})
						]
					}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-line p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-col gap-3",
							children: evidence.map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono text-xs text-muted",
								children: [
									fmtStamp(event.ts),
									" · ",
									kindLabel(event.kind),
									" · line ",
									event.line
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm break-words",
								children: event.message
							})] }, event.id))
						}), parent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => selectCase(parent.id),
							className: "mt-4 min-h-11 bg-ink px-4 text-sm text-surface",
							children: ["Open ", parent.id]
						})]
					})] }) }, alert.id);
				})
			})
		]
	});
}
function Report() {
	const report = useDesk((s) => s.report);
	const setReport = useDesk((s) => s.setReport);
	const disabled = useDesk((s) => s.disabledRules);
	const sourceName = useDesk((s) => s.sourceName);
	const events = useDesk((s) => s.events);
	const alerts = useDesk((s) => s.alerts);
	const cases = useDesk((s) => s.cases);
	const lab = scenarios.map((scenario) => {
		const result = analyze(scenario.raw, disabled, []);
		return {
			name: scenario.name,
			events: result.events.length,
			alerts: result.alerts.length,
			cases: result.cases.length
		};
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs uppercase tracking-widest text-muted",
					children: "One-page report"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium tracking-tight",
					children: "Week 6 write-up"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Edit the personal sections, then print or save as PDF. The lab numbers follow the rules you currently have armed."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => window.print(),
				className: "min-h-11 bg-signal px-4 text-sm font-medium text-surface",
				children: "Print report"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "report-page border border-line bg-surface p-5 sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs uppercase tracking-widest text-muted",
					children: "InternNova Cybersecurity · Week 6 of 6 · Project 11 · Advanced defensive"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-2 text-2xl font-medium tracking-tight",
					children: "Meridian Desk — detection engineering and SOC automation"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block text-sm",
					htmlFor: "student-name",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: "Name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "student-name",
						value: report.name,
						onChange: (event) => setReport({ name: event.target.value }),
						placeholder: "Your name",
						className: "mt-1 w-full border-b border-line bg-transparent py-1 text-base"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: "Project title",
					children: "Meridian Desk: an enterprise-style detection pipeline that ingests security logs, normalizes them, applies detection rules, opens alerts, enriches them, and turns related alerts into an investigation with a response checklist."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					id: "why",
					title: "Why did you choose this project?",
					value: report.why,
					onChange: (why) => setReport({ why })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: "Technologies / tools used",
					children: "TypeScript and React for the desk itself. The detection engine is original code: parsers for SSH syslog, Sysmon-style JSON, Apache access logs, connection lines, and DNS. Fourteen rules cover authentication, endpoint, network, web, and DNS, labeled with MITRE ATT&CK. Enrichment uses a small lab asset inventory, a user directory, and a threat-intel table of documentation-range addresses (TEST-NET), not live indicators. No paid SIEM, course, or scanner."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: "How you completed the project",
					children: "The pipeline is Log, then Normalize, then Detect, then Alert, then Case. Each raw line becomes one event with a time, a kind, and the actor fields later rules need. Rules use time windows (brute force, spray, scans, file bursts), a success-after-failure check, intel lookup, command patterns, and a beacon test based on interval and jitter. Alerts that share a host, user, or address within six hours become one case. The case keeps a timeline, the enrichment, and a checklist drawn from the rules that fired. Four synthetic captures ship with the desk, including a quiet day used as a true negative. The Lab page then generates one technique at a time — guessing, a beacon, a scan, a quiet morning — and checks that the expected rule fires. That is the loop from attack, to telemetry, to detection, to alert, to the case."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					id: "learned",
					title: "What you learned",
					value: report.learned,
					onChange: (learned) => setReport({ learned })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					id: "challenges",
					title: "Challenges faced",
					value: report.challenges,
					onChange: (challenges) => setReport({ challenges })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "Final outcome",
					children: [
						"The desk runs in the browser on synthetic data. With ",
						RULE_INFO.length - disabled.length,
						" of",
						" ",
						RULE_INFO.length,
						" rules armed, the loaded capture (",
						sourceName,
						") has ",
						events.length,
						" events,",
						" ",
						alerts.length,
						" alerts, and ",
						cases.length,
						" case",
						cases.length === 1 ? "" : "s",
						". Across the lab set:"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "mt-3 w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-line font-mono text-xs uppercase tracking-wider text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 font-medium",
								children: "Capture"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 font-medium",
								children: "Events"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 font-medium",
								children: "Alerts"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 font-medium",
								children: "Cases"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: lab.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: row.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 tabular-nums",
								children: row.events
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 tabular-nums",
								children: row.alerts
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 tabular-nums",
								children: row.cases
							})
						]
					}, row.name)) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-relaxed",
					children: "Bastion night is one case: password guessing, a successful login from an intel-listed address, encoded PowerShell, shadow-copy deletion, encryption-style filenames, and a timed beacon. Storefront is the scan plus the web attack. Slow channel is the beacon and the odd DNS. Quiet Monday stays at zero alerts, which is the check that the rules are not simply noisy."
				})
			]
		})]
	});
}
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-medium uppercase tracking-wider text-muted",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm leading-relaxed",
			children
		})]
	});
}
function Field({ id, title, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-medium uppercase tracking-wider text-muted",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: id,
				children: title
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			id,
			value,
			onChange: (event) => onChange(event.target.value),
			rows: 4,
			className: "mt-1 w-full resize-y bg-transparent text-sm leading-relaxed"
		})]
	});
}
function RulesView() {
	const disabled = useDesk((s) => s.disabledRules);
	const alerts = useDesk((s) => s.alerts);
	const toggleRule = useDesk((s) => s.toggleRule);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs uppercase tracking-widest text-muted",
				children: "Detection engineering"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 text-3xl font-medium tracking-tight",
				children: "Rules"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: "Each rule is a small, explainable check. Turn one off and run the capture again in your head — the floor updates immediately."
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "flex flex-col gap-3",
			children: RULE_INFO.map((rule) => {
				const on = !disabled.includes(rule.id);
				const hits = alerts.filter((alert) => alert.ruleId === rule.id).length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs",
										children: rule.id
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeverityTag, { severity: rule.severity }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-xs text-muted",
										children: [
											rule.mitre,
											" · ",
											rule.tactic
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-lg font-medium",
								children: rule.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: rule.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 font-mono text-xs text-muted",
								children: [
									rule.domain,
									" · ",
									hits,
									" hit",
									hits === 1 ? "" : "s",
									" on this capture"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": on,
						"aria-label": `${on ? "Disable" : "Enable"} ${rule.id}`,
						onClick: () => toggleRule(rule.id),
						className: `relative h-11 w-16 shrink-0 ${on ? "bg-ink" : "bg-line"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute top-2 size-7 bg-surface ${on ? "left-7" : "left-2"}` })
					})]
				}) }, rule.id);
			})
		})]
	});
}
var NAV = [
	{
		id: "floor",
		label: "Floor"
	},
	{
		id: "lab",
		label: "Lab"
	},
	{
		id: "ingest",
		label: "Ingest"
	},
	{
		id: "rules",
		label: "Rules"
	},
	{
		id: "queue",
		label: "Queue"
	},
	{
		id: "cases",
		label: "Cases"
	},
	{
		id: "hunt",
		label: "Hunt"
	},
	{
		id: "report",
		label: "Report"
	}
];
function Desk() {
	const view = useDesk((s) => s.view);
	const setView = useDesk((s) => s.setView);
	const sourceName = useDesk((s) => s.sourceName);
	const alerts = useDesk((s) => s.alerts.length);
	const cases = useDesk((s) => s.cases.length);
	const alertLabel = `${alerts} ${alerts === 1 ? "alert" : "alerts"}`;
	const caseLabel = `${cases} ${cases === 1 ? "case" : "cases"}`;
	(0, import_react.useEffect)(() => {
		useDesk.persist.rehydrate();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "no-print sticky top-0 z-10 border-b border-line bg-bg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-1 bg-signal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-11 place-items-center bg-ink text-surface",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 24 24",
							className: "size-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M9 3v18",
								stroke: "currentColor",
								strokeWidth: "2"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M14 3v18",
								stroke: "var(--color-signal)",
								strokeWidth: "2"
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg font-medium tracking-widest",
						children: "MERIDIAN"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-xs text-muted",
						children: [
							sourceName,
							" · ",
							alertLabel,
							" · ",
							caseLabel
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Desk",
					className: "flex flex-wrap",
					children: NAV.map((item) => {
						const active = view === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-current": active ? "page" : void 0,
							onClick: () => setView(item.id),
							className: `min-h-11 shrink-0 px-3 text-sm ${active ? "border-b-2 border-signal text-ink" : "text-muted"}`,
							children: item.label
						}, item.id);
					})
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-6xl px-4 py-6",
			children: [
				view === "floor" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Floor, {}),
				view === "lab" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lab, {}),
				view === "ingest" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingest, {}),
				view === "rules" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RulesView, {}),
				view === "queue" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Queue, {}),
				view === "cases" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cases, {}),
				view === "hunt" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hunt, {}),
				view === "report" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Report, {})
			]
		})]
	});
}
var SplitComponent = Desk;
export { SplitComponent as component };
