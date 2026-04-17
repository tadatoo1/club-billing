import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'shuishu-club-billing-v3';

const TYPE_OPTIONS = ['排位', '匹配', '趣味', '语聊', '礼物', '好友位', '其他游戏'];
const RECEIVE_OPTIONS = ['未收到', '已收到'];
const SETTLE_OPTIONS = ['未结清', '已结清'];
const LEVEL_OPTIONS = ['娱乐', '娱技', '技术', '技术顶尖'];

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f8fafc',
    padding: 24,
    color: '#0f172a',
    fontFamily: 'Arial, Helvetica, sans-serif',
  },
  container: {
    maxWidth: 1380,
    margin: '0 auto',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  title: {
    margin: 0,
    fontSize: 30,
    fontWeight: 700,
  },
  button: {
    border: 'none',
    background: '#2563eb',
    color: '#fff',
    padding: '10px 16px',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  buttonSecondary: {
    border: '1px solid #cbd5e1',
    background: '#fff',
    color: '#0f172a',
    padding: '10px 16px',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  buttonDanger: {
    border: '1px solid #fecaca',
    background: '#fff1f2',
    color: '#b91c1c',
    padding: '10px 16px',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 14,
    marginBottom: 20,
  },
  card: {
    background: '#fff',
    borderRadius: 18,
    padding: 18,
    boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 700,
  },
  tabs: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 18,
  },
  tab: {
    border: '1px solid #cbd5e1',
    background: '#fff',
    borderRadius: 14,
    padding: '10px 14px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  activeTab: {
    background: '#0f172a',
    color: '#fff',
    borderColor: '#0f172a',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: 18,
  },
  grid4: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 14,
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 14,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#334155',
  },
  input: {
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid #cbd5e1',
    fontSize: 14,
    width: '100%',
    boxSizing: 'border-box',
  },
  tableWrap: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 14,
  },
  th: {
    textAlign: 'left',
    padding: '12px 10px',
    borderBottom: '1px solid #e2e8f0',
    color: '#475569',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 10px',
    borderBottom: '1px solid #eef2f7',
    whiteSpace: 'nowrap',
    verticalAlign: 'top',
  },
  miniGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 12,
    marginBottom: 16,
  },
  miniBox: {
    background: '#f1f5f9',
    borderRadius: 16,
    padding: 14,
  },
  miniLabel: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 6,
  },
  miniValue: {
    fontSize: 20,
    fontWeight: 700,
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: 14,
  },
  smallMuted: {
    color: '#64748b',
    fontSize: 13,
  },
  dot: {
    display: 'inline-block',
    width: 10,
    height: 10,
    borderRadius: '50%',
    marginLeft: 8,
    verticalAlign: 'middle',
  },
};

const defaultData = {
  settings: {
    normal: { peiwan: 80, direct: 5, team: 15 },
    friend: { peiwan: 60, direct: 10, team: 30 },
  },
  staff: [],
  orders: [],
  topups: [],
  weeklySettlements: {},
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw);
    return {
      ...defaultData,
      ...parsed,
      settings: {
        normal: { ...defaultData.settings.normal, ...(parsed.settings?.normal || {}) },
        friend: { ...defaultData.settings.friend, ...(parsed.settings?.friend || {}) },
      },
      staff: parsed.staff || [],
      orders: parsed.orders || [],
      topups: parsed.topups || [],
      weeklySettlements: parsed.weeklySettlements || {},
    };
  } catch {
    return defaultData;
  }
}

function money(n) {
  return `¥${Number(n || 0).toFixed(2)}`;
}

function sum(arr) {
  return arr.reduce((a, b) => a + Number(b || 0), 0);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function makeId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getBaseDate(orders, fallbackDate) {
  const dates = orders.map((o) => o.date).filter(Boolean);
  if (fallbackDate) dates.push(fallbackDate);
  if (!dates.length) return todayStr();
  return dates.sort()[0];
}

function weekNumberFromBase(dateStr, baseDateStr) {
  if (!dateStr || !baseDateStr) return 1;
  const a = new Date(`${dateStr}T00:00:00`);
  const b = new Date(`${baseDateStr}T00:00:00`);
  const diff = Math.floor((a - b) / (1000 * 60 * 60 * 24));
  return Math.floor(diff / 7) + 1;
}

function weekLabelFromBase(dateStr, baseDateStr) {
  return `第${weekNumberFromBase(dateStr, baseDateStr)}周`;
}

function getWeekRange(baseDateStr, weekNo) {
  const start = new Date(`${baseDateStr}T00:00:00`);
  start.setDate(start.getDate() + (weekNo - 1) * 7);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end };
}

function getRateSet(type, settings) {
  return type === '好友位' ? settings.friend : settings.normal;
}

function settlementKey(kind, weekNo, idOrName) {
  return `${kind}__${weekNo}__${idOrName}`;
}

function downloadJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '水诉俱乐部账单数据.json';
  a.click();
  URL.revokeObjectURL(url);
}

function uploadJson(callback) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        callback(parsed);
      } catch {
        alert('导入失败，文件不是有效 JSON');
      }
    };
    reader.readAsText(file, 'utf-8');
  };
  input.click();
}

function exportBillPdf({ weeklyData, topStats }) {
  const orderedWeeks = [...weeklyData].sort((a, b) => a.weekNo - b.weekNo);

  const weeksHtml = orderedWeeks
    .map((week) => {
      const rowsHtml = week.orders
        .map(
          (o) => `
            <tr>
              <td>${o.date}</td>
              <td>${o.weekLabel}</td>
              <td>${o.board || ''}</td>
              <td>${o.direct || ''}</td>
              <td>${o.playerDisplay || ''}</td>
              <td>${o.type || ''}</td>
              <td>${money(o.amount)}</td>
              <td>${o.receiveStatus}</td>
            </tr>
          `
        )
        .join('');

      return `
        <div style="margin-bottom:24px;">
          <h2 style="margin:0 0 8px;font-size:18px;">${week.weekLabel}（${week.text}）</h2>
          <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:10px;font-size:13px;">
            <div>本周流水：${money(week.turnover)}</div>
            <div>本周订单数：${week.count}</div>
            <div>本周发出：${money(week.outAmount)}</div>
            <div>本周所得：${money(week.incomeAmount)}</div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr>
                <th style="border:1px solid #ccc;padding:6px;">日期</th>
                <th style="border:1px solid #ccc;padding:6px;">周数</th>
                <th style="border:1px solid #ccc;padding:6px;">板板</th>
                <th style="border:1px solid #ccc;padding:6px;">直属</th>
                <th style="border:1px solid #ccc;padding:6px;">陪玩</th>
                <th style="border:1px solid #ccc;padding:6px;">类型</th>
                <th style="border:1px solid #ccc;padding:6px;">金额</th>
                <th style="border:1px solid #ccc;padding:6px;">状态</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    })
    .join('');

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <title>水诉俱乐部账单</title>
      </head>
      <body style="font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111;">
        <h1 style="margin-top:0;">水诉俱乐部账单</h1>
        <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:20px;">
          <div>总流水：${money(topStats.total)}</div>
          <div>已发出：${money(topStats.paid)}</div>
          <div>未发出：${money(topStats.unpaid)}</div>
          <div>订单数：${topStats.count}</div>
          <div>总盈利：${money(topStats.profit)}</div>
        </div>
        ${weeksHtml}
      </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('浏览器阻止了新窗口，请允许弹窗后再试');
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
}

function TextInput(props) {
  return <input {...props} style={{ ...styles.input, ...(props.style || {}) }} />;
}

function SelectInput({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={styles.input}>
      <option value="">请选择</option>
      {options.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardTitle}>{label}</div>
      <div style={styles.cardValue}>{value}</div>
    </div>
  );
}

function StatusDot({ status }) {
  return (
    <span
      style={{
        ...styles.dot,
        background: status === '已结清' ? '#16a34a' : '#dc2626',
      }}
    />
  );
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState('entry');
  const [editMode, setEditMode] = useState(false);
  const [editTopupMode, setEditTopupMode] = useState(false);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [selectedTopupIds, setSelectedTopupIds] = useState([]);
  const [hireForm, setHireForm] = useState({ name: '', level: '娱乐' });
  const [leaveId, setLeaveId] = useState('');
  const [orderForm, setOrderForm] = useState({
    date: todayStr(),
    board: '',
    direct: '',
    playerId: '',
    type: '',
    price: '',
    quantity: '',
    receiveStatus: '未收到',
  });
  const [topupForm, setTopupForm] = useState({
    date: todayStr(),
    board: '',
    amount: '',
    note: '',
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const activeStaff = useMemo(() => data.staff.filter((s) => s.active), [data.staff]);

  const baseDate = useMemo(() => getBaseDate(data.orders, orderForm.date), [data.orders, orderForm.date]);

  const enrichedOrders = useMemo(() => {
    return data.orders.map((o) => {
      const rate = getRateSet(o.type, data.settings);
      const amount = Number(o.price || 0) * Number(o.quantity || 0);
      const peiwanAmount = amount * (Number(rate.peiwan || 0) / 100);
      const directAmount = amount * (Number(rate.direct || 0) / 100);
      const teamAmount = amount * (Number(rate.team || 0) / 100);
      const playerInfo = data.staff.find((s) => s.id === o.playerId);
      return {
        ...o,
        amount,
        peiwanAmount,
        directAmount,
        teamAmount,
        weekNo: weekNumberFromBase(o.date, baseDate),
        weekLabel: weekLabelFromBase(o.date, baseDate),
        playerDisplay: playerInfo ? `${playerInfo.name}-${playerInfo.level}` : '',
      };
    });
  }, [data.orders, data.settings, data.staff, baseDate]);

  const weekNumbers = useMemo(() => {
    const set = new Set(enrichedOrders.map((o) => o.weekNo));
    return Array.from(set).sort((a, b) => b - a);
  }, [enrichedOrders]);

  const weeklyData = useMemo(() => {
    return weekNumbers.map((weekNo) => {
      const orders = enrichedOrders.filter((o) => o.weekNo === weekNo);

      const playerRows = Array.from(new Set(orders.map((o) => o.playerId).filter(Boolean)))
        .map((playerId) => {
          const rows = orders.filter((o) => o.playerId === playerId);
          const player = data.staff.find((s) => s.id === playerId);
          const key = settlementKey('player', weekNo, playerId);
          return {
            key,
            playerId,
            name: player ? `${player.name}-${player.level}` : '',
            orderCount: rows.length,
            amount: sum(rows.map((o) => o.peiwanAmount)),
            payoutStatus: data.weeklySettlements[key] || '未结清',
          };
        })
        .sort((a, b) => b.amount - a.amount);

      const directRows = Array.from(new Set(orders.map((o) => o.direct).filter(Boolean)))
        .map((directName) => {
          const rows = orders.filter((o) => o.direct === directName);
          const key = settlementKey('direct', weekNo, directName);
          return {
            key,
            name: directName,
            orderCount: rows.length,
            amount: sum(rows.map((o) => o.directAmount)),
            payoutStatus: data.weeklySettlements[key] || '未结清',
          };
        })
        .sort((a, b) => b.amount - a.amount);

      const range = getWeekRange(baseDate, weekNo);
      return {
        weekNo,
        weekLabel: `第${weekNo}周`,
        text: `${range.start.toLocaleDateString()} - ${range.end.toLocaleDateString()}`,
        orders,
        playerRows,
        directRows,
        turnover: sum(orders.map((o) => o.amount)),
        count: orders.length,
        outAmount: sum(orders.map((o) => o.peiwanAmount + o.directAmount)),
        incomeAmount: sum(orders.map((o) => o.teamAmount)),
      };
    });
  }, [weekNumbers, enrichedOrders, data.staff, baseDate, data.weeklySettlements]);

  const topStats = useMemo(() => {
    const total = sum(enrichedOrders.map((o) => o.amount));
    const paid = sum(
      weeklyData.flatMap((w) => [...w.playerRows, ...w.directRows]).filter((x) => x.payoutStatus === '已结清').map((x) => x.amount)
    );
    const unpaid = sum(
      weeklyData.flatMap((w) => [...w.playerRows, ...w.directRows]).filter((x) => x.payoutStatus === '未结清').map((x) => x.amount)
    );
    const profit = sum(enrichedOrders.map((o) => o.teamAmount));
    return {
      total,
      paid,
      unpaid,
      count: enrichedOrders.length,
      profit,
    };
  }, [enrichedOrders, weeklyData]);

  const boardSummary = useMemo(() => {
    const boardNames = Array.from(
      new Set([
        ...data.topups.map((t) => t.board).filter(Boolean),
        ...enrichedOrders.map((o) => o.board).filter(Boolean),
      ])
    );
    return boardNames
      .map((board) => {
        const totalTopup = sum(data.topups.filter((t) => t.board === board).map((t) => t.amount));
        const consumed = sum(enrichedOrders.filter((o) => o.board === board).map((o) => o.amount));
        return {
          board,
          totalTopup,
          consumed,
          balance: totalTopup - consumed,
        };
      })
      .sort((a, b) => b.balance - a.balance);
  }, [data.topups, enrichedOrders]);

  const staffBoard = useMemo(() => {
    const orderStats = {};
    enrichedOrders.forEach((o) => {
      if (!o.playerId) return;
      if (!orderStats[o.playerId]) orderStats[o.playerId] = { count: 0, amount: 0 };
      orderStats[o.playerId].count += 1;
      orderStats[o.playerId].amount += o.amount;
    });

    const grouped = {
      娱乐: [],
      娱技: [],
      技术: [],
      技术顶尖: [],
    };

    data.staff
      .filter((s) => s.active)
      .forEach((s) => {
        const stat = orderStats[s.id] || { count: 0, amount: 0 };
        grouped[s.level].push({
          id: s.id,
          label: `${s.name}-${s.level}`,
          count: stat.count,
          amount: stat.amount,
        });
      });

    Object.keys(grouped).forEach((k) => grouped[k].sort((a, b) => b.amount - a.amount));
    return grouped;
  }, [data.staff, enrichedOrders]);

  function saveImported(json) {
    setData({
      settings: {
        normal: { peiwan: 80, direct: 5, team: 15, ...(json.settings?.normal || {}) },
        friend: { peiwan: 60, direct: 10, team: 30, ...(json.settings?.friend || {}) },
      },
      staff: json.staff || [],
      orders: json.orders || [],
      topups: json.topups || [],
      weeklySettlements: json.weeklySettlements || {},
    });
  }

  function addOrder() {
    if (!orderForm.date || !orderForm.board || !orderForm.playerId) return;
    setData((prev) => ({
      ...prev,
      orders: [{ id: makeId(), ...orderForm }, ...prev.orders],
    }));
    setOrderForm({
      date: todayStr(),
      board: '',
      direct: '',
      playerId: '',
      type: '',
      price: '',
      quantity: '',
      receiveStatus: '未收到',
    });
  }

  function addTopup() {
    if (!topupForm.date || !topupForm.board || !topupForm.amount) return;
    setData((prev) => ({
      ...prev,
      topups: [
        {
          id: makeId(),
          date: topupForm.date,
          board: topupForm.board,
          amount: Number(topupForm.amount || 0),
          note: topupForm.note,
        },
        ...prev.topups,
      ],
    }));
    setTopupForm({
      date: todayStr(),
      board: '',
      amount: '',
      note: '',
    });
  }

  function addStaff() {
    if (!hireForm.name) return;
    setData((prev) => ({
      ...prev,
      staff: [
        ...prev.staff,
        {
          id: makeId(),
          name: hireForm.name,
          level: hireForm.level,
          active: true,
          leaveAt: '',
        },
      ],
    }));
    setHireForm({ name: '', level: '娱乐' });
  }

  function leaveStaff() {
    if (!leaveId) return;
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === leaveId ? { ...s, active: false, leaveAt: todayStr() } : s)),
    }));
    setLeaveId('');
  }

  function updateOrder(id, patch) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  }

  function updateTopup(id, patch) {
    setData((prev) => ({
      ...prev,
      topups: prev.topups.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }

  function toggleSelected(id) {
    setSelectedOrderIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectedTopup(id) {
    setSelectedTopupIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function deleteSelected() {
    if (!selectedOrderIds.length) return;
    setData((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => !selectedOrderIds.includes(o.id)),
    }));
    setSelectedOrderIds([]);
  }

  function deleteSelectedTopups() {
    if (!selectedTopupIds.length) return;
    setData((prev) => ({
      ...prev,
      topups: prev.topups.filter((t) => !selectedTopupIds.includes(t.id)),
    }));
    setSelectedTopupIds([]);
  }

  function updateSettings(mode, key, value) {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [mode]: {
          ...prev.settings[mode],
          [key]: Number(value || 0),
        },
      },
    }));
  }

  function updateWeeklySettlement(key, value) {
    setData((prev) => ({
      ...prev,
      weeklySettlements: {
        ...prev.weeklySettlements,
        [key]: value,
      },
    }));
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.topBar}>
          <h1 style={styles.title}>水诉俱乐部账单系统 by 困属性</h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button style={styles.buttonSecondary} onClick={() => uploadJson(saveImported)}>导入数据</button>
            <button style={styles.buttonSecondary} onClick={() => downloadJson(data)}>导出数据</button>
            <button style={styles.button} onClick={() => exportBillPdf({ weeklyData, topStats })}>导出账单</button>
          </div>
        </div>

        <div style={styles.statGrid}>
          <StatCard label="总流水" value={money(topStats.total)} />
          <StatCard label="已发出" value={money(topStats.paid)} />
          <StatCard label="未发出" value={money(topStats.unpaid)} />
          <StatCard label="订单数" value={String(topStats.count)} />
          <StatCard label="总盈利" value={money(topStats.profit)} />
        </div>

        <div style={styles.tabs}>
          {[
            ['entry', '明细录入'],
            ['list', '订单列表'],
            ['weeks', '每周汇总'],
            ['balance', '板板余额'],
            ['staffBoard', '店内人员'],
            ['rate', '比例调整'],
            ['staff', '陪玩管理'],
          ].map(([key, label]) => (
            <button
              key={key}
              style={{ ...styles.tab, ...(tab === key ? styles.activeTab : {}) }}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'entry' && (
          <div style={styles.grid2}>
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>订单录入</h3>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>日期</label>
                  <TextInput type="date" value={orderForm.date} onChange={(e) => setOrderForm({ ...orderForm, date: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>周数</label>
                  <TextInput readOnly value={weekLabelFromBase(orderForm.date, baseDate)} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>板板</label>
                  <TextInput value={orderForm.board} onChange={(e) => setOrderForm({ ...orderForm, board: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>直属</label>
                  <TextInput value={orderForm.direct} onChange={(e) => setOrderForm({ ...orderForm, direct: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>陪玩</label>
                  <select
                    value={orderForm.playerId}
                    onChange={(e) => setOrderForm({ ...orderForm, playerId: e.target.value })}
                    style={styles.input}
                  >
                    <option value="">请选择</option>
                    {activeStaff.map((s) => (
                      <option key={s.id} value={s.id}>{`${s.name}-${s.level}`}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>类型</label>
                  <SelectInput value={orderForm.type} onChange={(v) => setOrderForm({ ...orderForm, type: v })} options={TYPE_OPTIONS} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>单价</label>
                  <TextInput type="number" value={orderForm.price} onChange={(e) => setOrderForm({ ...orderForm, price: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>时长 / 局数</label>
                  <TextInput type="number" value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>状态</label>
                  <SelectInput value={orderForm.receiveStatus} onChange={(v) => setOrderForm({ ...orderForm, receiveStatus: v })} options={RECEIVE_OPTIONS} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>金额</label>
                  <TextInput readOnly value={money(Number(orderForm.price || 0) * Number(orderForm.quantity || 0))} />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button style={{ ...styles.button, width: '100%' }} onClick={addOrder}>添加订单</button>
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>充值录入</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                <div style={styles.field}>
                  <label style={styles.label}>日期</label>
                  <TextInput type="date" value={topupForm.date} onChange={(e) => setTopupForm({ ...topupForm, date: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>板板</label>
                  <TextInput value={topupForm.board} onChange={(e) => setTopupForm({ ...topupForm, board: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>充值金额</label>
                  <TextInput type="number" value={topupForm.amount} onChange={(e) => setTopupForm({ ...topupForm, amount: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>备注</label>
                  <textarea
                    value={topupForm.note}
                    onChange={(e) => setTopupForm({ ...topupForm, note: e.target.value })}
                    style={{ ...styles.input, minHeight: 90, resize: 'vertical' }}
                  />
                </div>
                <button style={{ ...styles.button, width: '100%' }} onClick={addTopup}>添加充值</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'list' && (
          <div style={styles.card}>
            <div style={styles.topBar}>
              <h3 style={{ margin: 0 }}>订单列表</h3>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button style={styles.buttonSecondary} onClick={() => setEditMode((v) => !v)}>
                  {editMode ? '完成编辑' : '编辑'}
                </button>
                <button style={styles.buttonDanger} onClick={deleteSelected}>删除勾选</button>
              </div>
            </div>

            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['日期', '周数', '板板', '直属', '陪玩', '类型', '单价', '时长/局数', '金额', '状态', '勾选'].map((h) => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {enrichedOrders.map((o) => (
                    <tr key={o.id}>
                      <td style={styles.td}>
                        {editMode ? (
                          <TextInput type="date" value={o.date} onChange={(e) => updateOrder(o.id, { date: e.target.value })} />
                        ) : o.date}
                      </td>
                      <td style={styles.td}>{o.weekLabel}</td>
                      <td style={styles.td}>
                        {editMode ? (
                          <TextInput value={o.board} onChange={(e) => updateOrder(o.id, { board: e.target.value })} />
                        ) : o.board}
                      </td>
                      <td style={styles.td}>
                        {editMode ? (
                          <TextInput value={o.direct} onChange={(e) => updateOrder(o.id, { direct: e.target.value })} />
                        ) : o.direct}
                      </td>
                      <td style={styles.td}>
                        {editMode ? (
                          <select
                            value={o.playerId}
                            onChange={(e) => updateOrder(o.id, { playerId: e.target.value })}
                            style={styles.input}
                          >
                            <option value="">请选择</option>
                            {activeStaff.map((s) => (
                              <option key={s.id} value={s.id}>{`${s.name}-${s.level}`}</option>
                            ))}
                          </select>
                        ) : o.playerDisplay}
                      </td>
                      <td style={styles.td}>
                        {editMode ? (
                          <SelectInput value={o.type} onChange={(v) => updateOrder(o.id, { type: v })} options={TYPE_OPTIONS} />
                        ) : o.type}
                      </td>
                      <td style={styles.td}>
                        {editMode ? (
                          <TextInput type="number" value={o.price} onChange={(e) => updateOrder(o.id, { price: e.target.value })} />
                        ) : money(o.price)}
                      </td>
                      <td style={styles.td}>
                        {editMode ? (
                          <TextInput type="number" value={o.quantity} onChange={(e) => updateOrder(o.id, { quantity: e.target.value })} />
                        ) : o.quantity}
                      </td>
                      <td style={styles.td}>{money(o.amount)}</td>
                      <td style={styles.td}>
                        {editMode ? (
                          <SelectInput value={o.receiveStatus} onChange={(v) => updateOrder(o.id, { receiveStatus: v })} options={RECEIVE_OPTIONS} />
                        ) : o.receiveStatus}
                      </td>
                      <td style={styles.td}>
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(o.id)}
                          onChange={() => toggleSelected(o.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'weeks' && (
          <div style={{ display: 'grid', gap: 18 }}>
            {weeklyData.map((week) => (
              <div key={week.weekNo} style={styles.card}>
                <h3 style={styles.sectionTitle}>{week.weekLabel}｜{week.text}</h3>

                <div style={styles.miniGrid}>
                  <div style={styles.miniBox}>
                    <div style={styles.miniLabel}>本周流水</div>
                    <div style={styles.miniValue}>{money(week.turnover)}</div>
                  </div>
                  <div style={styles.miniBox}>
                    <div style={styles.miniLabel}>本周订单数</div>
                    <div style={styles.miniValue}>{week.count}</div>
                  </div>
                  <div style={styles.miniBox}>
                    <div style={styles.miniLabel}>本周发出</div>
                    <div style={styles.miniValue}>{money(week.outAmount)}</div>
                  </div>
                  <div style={styles.miniBox}>
                    <div style={styles.miniLabel}>本周所得</div>
                    <div style={styles.miniValue}>{money(week.incomeAmount)}</div>
                  </div>
                </div>

                <div style={styles.grid2}>
                  <div style={{ ...styles.card, background: '#f8fafc', boxShadow: 'none' }}>
                    <h4 style={{ marginTop: 0 }}>陪玩分成</h4>
                    <div style={styles.tableWrap}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.th}>陪玩</th>
                            <th style={styles.th}>单数</th>
                            <th style={styles.th}>金额</th>
                            <th style={styles.th}>结算状态</th>
                          </tr>
                        </thead>
                        <tbody>
                          {week.playerRows.map((r) => (
                            <tr key={r.key}>
                              <td style={styles.td}>{r.name}</td>
                              <td style={styles.td}>{r.orderCount}</td>
                              <td style={styles.td}>{money(r.amount)}</td>
                              <td style={styles.td}>
                                <select
                                  value={r.payoutStatus}
                                  onChange={(e) => updateWeeklySettlement(r.key, e.target.value)}
                                  style={{ ...styles.input, maxWidth: 140 }}
                                >
                                  {SETTLE_OPTIONS.map((x) => (
                                    <option key={x} value={x}>{x}</option>
                                  ))}
                                </select>
                                <StatusDot status={r.payoutStatus} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div style={{ ...styles.card, background: '#f8fafc', boxShadow: 'none' }}>
                    <h4 style={{ marginTop: 0 }}>直属分成</h4>
                    <div style={styles.tableWrap}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.th}>直属</th>
                            <th style={styles.th}>单数</th>
                            <th style={styles.th}>金额</th>
                            <th style={styles.th}>结算状态</th>
                          </tr>
                        </thead>
                        <tbody>
                          {week.directRows.map((r) => (
                            <tr key={r.key}>
                              <td style={styles.td}>{r.name}</td>
                              <td style={styles.td}>{r.orderCount}</td>
                              <td style={styles.td}>{money(r.amount)}</td>
                              <td style={styles.td}>
                                <select
                                  value={r.payoutStatus}
                                  onChange={(e) => updateWeeklySettlement(r.key, e.target.value)}
                                  style={{ ...styles.input, maxWidth: 140 }}
                                >
                                  {SETTLE_OPTIONS.map((x) => (
                                    <option key={x} value={x}>{x}</option>
                                  ))}
                                </select>
                                <StatusDot status={r.payoutStatus} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'balance' && (
          <div style={styles.grid2}>
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>板板余额</h3>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>板板</th>
                      <th style={styles.th}>总充值</th>
                      <th style={styles.th}>已消费</th>
                      <th style={styles.th}>余额</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boardSummary.map((row) => (
                      <tr key={row.board}>
                        <td style={styles.td}>{row.board}</td>
                        <td style={styles.td}>{money(row.totalTopup)}</td>
                        <td style={styles.td}>{money(row.consumed)}</td>
                        <td style={styles.td}>{money(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.topBar}>
                <h3 style={{ margin: 0 }}>充值记录</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    style={styles.buttonSecondary}
                    onClick={() => setEditTopupMode((v) => !v)}
                  >
                    {editTopupMode ? '完成编辑' : '编辑'}
                  </button>
                  <button style={styles.buttonDanger} onClick={deleteSelectedTopups}>
                    删除勾选
                  </button>
                </div>
              </div>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>日期</th>
                      <th style={styles.th}>板板</th>
                      <th style={styles.th}>充值金额</th>
                      <th style={styles.th}>备注</th>
                      <th style={styles.th}>勾选</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topups.map((t) => (
                      <tr key={t.id}>
                        <td style={styles.td}>
                          {editTopupMode ? (
                            <TextInput
                              type="date"
                              value={t.date}
                              onChange={(e) => updateTopup(t.id, { date: e.target.value })}
                            />
                          ) : (
                            t.date
                          )}
                        </td>
                        <td style={styles.td}>
                          {editTopupMode ? (
                            <TextInput
                              value={t.board}
                              onChange={(e) => updateTopup(t.id, { board: e.target.value })}
                            />
                          ) : (
                            t.board
                          )}
                        </td>
                        <td style={styles.td}>
                          {editTopupMode ? (
                            <TextInput
                              type="number"
                              value={t.amount}
                              onChange={(e) =>
                                updateTopup(t.id, { amount: Number(e.target.value || 0) })
                              }
                            />
                          ) : (
                            money(t.amount)
                          )}
                        </td>
                        <td style={styles.td}>
                          {editTopupMode ? (
                            <TextInput
                              value={t.note}
                              onChange={(e) => updateTopup(t.id, { note: e.target.value })}
                            />
                          ) : (
                            t.note
                          )}
                        </td>
                        <td style={styles.td}>
                          <input
                            type="checkbox"
                            checked={selectedTopupIds.includes(t.id)}
                            onChange={() => toggleSelectedTopup(t.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'staffBoard' && (
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>店内人员</h3>
            <div style={styles.grid4}>
              {LEVEL_OPTIONS.map((level) => (
                <div key={level} style={{ ...styles.card, padding: 14, background: '#f8fafc', boxShadow: 'none' }}>
                  <h4 style={{ marginTop: 0 }}>{level}</h4>
                  <div style={styles.tableWrap}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>陪玩</th>
                          <th style={styles.th}>单量</th>
                          <th style={styles.th}>金额</th>
                        </tr>
                      </thead>
                      <tbody>
                        {staffBoard[level].map((row) => (
                          <tr key={row.id}>
                            <td style={styles.td}>{row.label}</td>
                            <td style={styles.td}>{row.count}</td>
                            <td style={styles.td}>{money(row.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'rate' && (
          <div style={styles.grid2}>
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>正常抽成</h3>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>陪玩 %</label>
                  <TextInput type="number" value={data.settings.normal.peiwan} onChange={(e) => updateSettings('normal', 'peiwan', e.target.value)} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>直属 %</label>
                  <TextInput type="number" value={data.settings.normal.direct} onChange={(e) => updateSettings('normal', 'direct', e.target.value)} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>团 %</label>
                  <TextInput type="number" value={data.settings.normal.team} onChange={(e) => updateSettings('normal', 'team', e.target.value)} />
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>好友位抽成</h3>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>陪玩 %</label>
                  <TextInput type="number" value={data.settings.friend.peiwan} onChange={(e) => updateSettings('friend', 'peiwan', e.target.value)} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>直属 %</label>
                  <TextInput type="number" value={data.settings.friend.direct} onChange={(e) => updateSettings('friend', 'direct', e.target.value)} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>团 %</label>
                  <TextInput type="number" value={data.settings.friend.team} onChange={(e) => updateSettings('friend', 'team', e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'staff' && (
          <div style={styles.grid2}>
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>陪玩入职</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                <div style={styles.field}>
                  <label style={styles.label}>接单名</label>
                  <TextInput value={hireForm.name} onChange={(e) => setHireForm({ ...hireForm, name: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>技术水平</label>
                  <SelectInput value={hireForm.level} onChange={(v) => setHireForm({ ...hireForm, level: v })} options={LEVEL_OPTIONS} />
                </div>
                <button style={styles.button} onClick={addStaff}>确认入职</button>
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>陪玩离职</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                <div style={styles.field}>
                  <label style={styles.label}>选择陪玩</label>
                  <select value={leaveId} onChange={(e) => setLeaveId(e.target.value)} style={styles.input}>
                    <option value="">请选择</option>
                    {activeStaff.map((s) => (
                      <option key={s.id} value={s.id}>{`${s.name}-${s.level}`}</option>
                    ))}
                  </select>
                </div>
                <button style={styles.buttonDanger} onClick={leaveStaff}>确认离职</button>
                <div style={styles.smallMuted}>离职后不会再出现在以后选择里，但历史订单会保留。</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}