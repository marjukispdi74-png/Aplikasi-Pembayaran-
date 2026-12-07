const STORAGE_KEY = "app-pembayaran-siswa";

const defaultPayments = [
  {
    id: "pay-1",
    studentName: "Andi",
    studentClass: "X-A",
    month: "Januari",
    amount: 450000,
    dueDate: "2026-11-05",
    status: "lunas",
    paidDate: "2026-11-05",
    notes: "Pembayaran semester ganjil"
  },
  {
    id: "pay-2",
    studentName: "Sinta Putri",
    studentClass: "XI-B",
    month: "Januari",
    amount: 500000,
    dueDate: "2026-11-10",
    status: "belum",
    paidDate: "",
    notes: "Belum melunasi tagihan"
  },
  {
    id: "pay-3",
    studentName: "Budi Santoso",
    studentClass: "XII-C",
    month: "Januari",
    amount: 600000,
    dueDate: "2026-11-12",
    status: "lunas",
    paidDate: "2026-11-11",
    notes: "Pembayaran lewat transfer"
  },
  {
    id: "pay-4",
    studentName: "Rina Amelia",
    studentClass: "X-B",
    month: "Februari",
    amount: 450000,
    dueDate: "2026-12-01",
    status: "belum",
    paidDate: "",
    notes: "Menunggu konfirmasi sekolah"
  }
];

const paymentForm = document.getElementById("paymentForm");
const paymentTableBody = document.getElementById("paymentTableBody");
const searchInput = document.getElementById("searchInput");
const totalStudentsEl = document.getElementById("totalStudents");
const totalCollectedEl = document.getElementById("totalCollected");
const totalOutstandingEl = document.getElementById("totalOutstanding");
const monthlyTotalEl = document.getElementById("monthlyTotal");
const resetDataBtn = document.getElementById("resetDataBtn");
const clearFormBtn = document.getElementById("clearFormBtn");

let payments = getSavedPayments();

function getSavedPayments() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return [...defaultPayments];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : [...defaultPayments];
  } catch (error) {
    return [...defaultPayments];
  }
}

function savePayments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payments));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function renderSummary() {
  const totalStudents = payments.length;
  const totalCollected = payments
    .filter((payment) => payment.status === "lunas")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const totalOutstanding = payments
    .filter((payment) => payment.status === "belum")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const currentMonth = new Date().toLocaleString("id-ID", { month: "long" });
  const monthlyTotal = payments
    .filter((payment) => payment.month === currentMonth)
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  totalStudentsEl.textContent = totalStudents;
  totalCollectedEl.textContent = formatCurrency(totalCollected);
  totalOutstandingEl.textContent = formatCurrency(totalOutstanding);
  monthlyTotalEl.textContent = formatCurrency(monthlyTotal);
}

function renderTable() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filteredPayments = payments.filter((payment) => {
    const searchable = [
      payment.studentName,
      payment.studentClass,
      payment.month,
      payment.amount,
      payment.status,
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(searchTerm);
  });

  if (!filteredPayments.length) {
    paymentTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">Tidak ada data pembayaran yang cocok.</td>
      </tr>
    `;
    return;
  }

  paymentTableBody.innerHTML = filteredPayments
    .map(
      (payment) => `
        <tr>
          <td>${payment.studentName}</td>
          <td>${payment.studentClass}</td>
          <td>${payment.month}</td>
          <td>${formatCurrency(payment.amount)}</td>
          <td>${formatDate(payment.dueDate)}</td>
          <td>
            <span class="status-badge ${payment.status === "lunas" ? "lunas" : "belum"}">
              ${payment.status === "lunas" ? "Lunas" : "Belum"}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button class="action-btn pay" type="button" data-action="toggle" data-id="${payment.id}">
                ${payment.status === "lunas" ? "Ubah ke Belum" : "Tandai Lunas"}
              </button>
              <button class="action-btn delete" type="button" data-action="delete" data-id="${payment.id}">
                Hapus
              </button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function updatePaymentStatus(id) {
  payments = payments.map((payment) => {
    if (payment.id !== id) return payment;

    const nextStatus = payment.status === "lunas" ? "belum" : "lunas";
    return {
      ...payment,
      status: nextStatus,
      paidDate: nextStatus === "lunas" ? new Date().toISOString().slice(0, 10) : "",
    };
  });

  savePayments();
  render();
}

function deletePayment(id) {
  payments = payments.filter((payment) => payment.id !== id);
  savePayments();
  render();
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(paymentForm);
  const paymentData = {
    id: `pay-${Date.now()}`,
    studentName: formData.get("studentName").toString().trim(),
    studentClass: formData.get("studentClass").toString().trim(),
    month: formData.get("month").toString(),
    amount: Number(formData.get("amount")) || 0,
    dueDate: formData.get("dueDate").toString(),
    status: formData.get("status").toString(),
    paidDate: formData.get("status") === "lunas" ? new Date().toISOString().slice(0, 10) : "",
    notes: "Pembayaran baru",
  };

  if (!paymentData.studentName || !paymentData.studentClass || !paymentData.dueDate || paymentData.amount <= 0) {
    alert("Mohon lengkapi data dengan benar.");
    return;
  }

  payments = [paymentData, ...payments];
  savePayments();
  paymentForm.reset();
  render();
}

function handleTableClick(event) {
  const target = event.target.closest("button[data-action]");
  if (!target) return;

  const { action, id } = target.dataset;

  if (action === "toggle") {
    updatePaymentStatus(id);
  }

  if (action === "delete") {
    const shouldDelete = window.confirm("Apakah Anda yakin ingin menghapus data pembayaran ini?");
    if (shouldDelete) {
      deletePayment(id);
    }
  }
}

function resetData() {
  const shouldReset = window.confirm("Apakah Anda yakin ingin mengembalikan data awal? Semua data yang berubah akan dihapus.");
  if (!shouldReset) return;

  payments = [...defaultPayments];
  savePayments();
  paymentForm.reset();
  render();
}

function render() {
  renderSummary();
  renderTable();
}

paymentForm.addEventListener("submit", handleSubmit);
paymentTableBody.addEventListener("click", handleTableClick);
searchInput.addEventListener("input", renderTable);
resetDataBtn.addEventListener("click", resetData);
clearFormBtn.addEventListener("click", () => paymentForm.reset());

render();
