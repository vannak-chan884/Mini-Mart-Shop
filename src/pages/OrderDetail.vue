<template>
  <div>
    <Navbar class="no-print" />

    <div class="max-w-2xl mx-auto px-4 py-10">
      <router-link
        to="/orders"
        class="no-print inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 mb-6 no-underline transition"
      >
        ← Back to Orders
      </router-link>

      <!-- Loading -->
      <div v-if="loading" class="space-y-4 animate-pulse no-print">
        <div class="h-6 bg-gray-200 rounded w-48 mb-2"></div>
        <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
          <div class="h-4 bg-gray-200 rounded w-full"></div>
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>

      <div v-else-if="!order" class="text-center py-20 no-print">
        <div class="text-5xl mb-4">🔍</div>
        <p class="text-gray-500">Order not found.</p>
      </div>

      <div v-else>
        <!-- ══════════════════════════════
             STATUS BANNER (no print)
             ══════════════════════════════ -->
        <div
          :class="statusBannerClass(order.status)"
          class="no-print rounded-2xl p-4 mb-5 flex items-center justify-between"
        >
          <div class="flex items-center gap-3">
            <span class="text-2xl">{{ statusIcon(order.status) }}</span>
            <div>
              <p class="font-bold text-sm">{{ statusTitle(order.status) }}</p>
              <p class="text-xs opacity-75">
                {{ statusDescription(order.status) }}
              </p>
            </div>
          </div>
          <span
            class="text-xs font-bold px-3 py-1 rounded-full bg-white bg-opacity-50"
          >
            {{ order.status?.toUpperCase() }}
          </span>
        </div>

        <!-- ══════════════════════════════
             COD DELIVERY TIMELINE (no print, cash only)
             ══════════════════════════════ -->
        <div
          v-if="order.payment_method === 'cash'"
          class="no-print bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4"
        >
          <h3 class="font-bold text-gray-900 text-sm mb-4">
            📦 Delivery Status
          </h3>
          <div class="relative">
            <!-- Progress line -->
            <div class="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-100"></div>
            <div
              class="absolute left-4 top-4 w-0.5 bg-blue-400 transition-all duration-500"
              :style="{ height: timelineProgress }"
            ></div>

            <!-- Steps -->
            <div class="space-y-5">
              <div
                v-for="step in timelineSteps"
                :key="step.key"
                class="flex items-start gap-4 relative"
              >
                <div
                  :class="[
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition',
                    stepDone(step.key)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-400',
                  ]"
                >
                  <span class="text-sm">{{ step.icon }}</span>
                </div>
                <div class="pt-1">
                  <p
                    :class="[
                      'text-sm font-semibold',
                      stepDone(step.key) ? 'text-gray-900' : 'text-gray-400',
                    ]"
                  >
                    {{ step.label }}
                  </p>
                  <p class="text-xs text-gray-400">{{ step.description }}</p>
                  <!-- Show confirmed_at on paid step -->
                  <p
                    v-if="
                      step.key === 'paid' &&
                      order.confirmed_at &&
                      stepDone('paid')
                    "
                    class="text-xs text-green-600 mt-0.5"
                  >
                    Confirmed {{ formatDate(order.confirmed_at) }}
                    <span v-if="order.confirmed_by">
                      by {{ order.confirmed_by.name }}</span
                    >
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════
             PAYMENT PROOF (no print, if uploaded)
             ══════════════════════════════ -->
        <div
          v-if="order.payment_proof_url || order.payment_reference"
          class="no-print bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4"
        >
          <h3 class="font-bold text-gray-900 text-sm mb-3">🧾 Payment Proof</h3>

          <div
            v-if="order.payment_reference"
            class="flex items-center gap-2 mb-3"
          >
            <span class="text-xs text-gray-500">Reference:</span>
            <span
              class="text-sm font-mono font-semibold text-gray-900 bg-gray-50 px-3 py-1 rounded-lg"
            >
              {{ order.payment_reference }}
            </span>
          </div>

          <div v-if="order.payment_proof_url">
            <p class="text-xs text-gray-500 mb-2">Transaction photo:</p>
            <img
              :src="order.payment_proof_url"
              alt="Payment proof"
              class="rounded-xl border border-gray-200 max-w-full cursor-pointer hover:opacity-90 transition"
              @click="showProofModal = true"
            />
          </div>
        </div>

        <!-- ══════════════════════════════
             ADMIN UPDATE PANEL (no print, admin/cashier only)
             ══════════════════════════════ -->
        <div
          v-if="
            isStaff &&
            order.payment_method === 'cash' &&
            order.status !== 'paid' &&
            order.status !== 'cancelled'
          "
          class="no-print bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-4"
        >
          <h3 class="font-bold text-amber-900 text-sm mb-4">
            ⚙️ Update Order Status
          </h3>

          <div class="space-y-3">
            <!-- Status selector -->
            <div>
              <label class="block text-xs font-medium text-amber-800 mb-1"
                >New Status</label
              >
              <select
                v-model="updateForm.status"
                class="w-full px-3 py-2.5 border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
              >
                <option value="pending">🟡 Pending</option>
                <option value="delivering">🔵 Delivering</option>
                <option value="paid">🟢 Paid — Payment Received</option>
                <option value="cancelled">🔴 Cancelled</option>
              </select>
            </div>

            <!-- Payment reference (shown when marking as paid) -->
            <div v-if="updateForm.status === 'paid'">
              <label class="block text-xs font-medium text-amber-800 mb-1"
                >Payment Reference
                <span class="text-gray-400">(optional)</span></label
              >
              <input
                v-model="updateForm.payment_reference"
                type="text"
                placeholder="e.g. ABA TXN #123456, Cash collected"
                class="w-full px-3 py-2.5 border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <!-- Photo upload (shown when marking as paid) -->
            <div v-if="updateForm.status === 'paid'">
              <label class="block text-xs font-medium text-amber-800 mb-1"
                >Payment Photo
                <span class="text-gray-400">(optional)</span></label
              >
              <input
                type="file"
                accept="image/*"
                @change="onProofSelected"
                class="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 transition"
              />
              <!-- Preview -->
              <div v-if="proofPreview" class="mt-2">
                <img
                  :src="proofPreview"
                  class="w-32 h-32 object-cover rounded-xl border border-amber-200"
                />
              </div>
            </div>

            <!-- Submit -->
            <button
              @click="submitStatusUpdate"
              :disabled="updating"
              class="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
            >
              <svg
                v-if="updating"
                class="animate-spin w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              {{ updating ? "Updating..." : "Update Order" }}
            </button>
          </div>
        </div>

        <!-- ══════════════════════════════
             RECEIPT (screen + print)
             ══════════════════════════════ -->
        <div id="receipt" class="receipt-wrap">
          <div class="receipt-header">
            <p class="receipt-shop">🏪 Sreynoy Mart</p>
            <p class="receipt-sub">Phnom Penh, Cambodia</p>
            <div class="receipt-divider"></div>
            <p class="receipt-invoice">{{ order.invoice_no }}</p>
            <p class="receipt-date">{{ formatDate(order.created_at) }}</p>
            <!-- Status on receipt -->
            <p class="receipt-status">{{ statusTitle(order.status) }}</p>
          </div>

          <div class="receipt-divider"></div>
          <div class="receipt-items">
            <div
              v-for="item in order.items"
              :key="item.id"
              class="receipt-item"
            >
              <div class="receipt-item-name">
                {{ item.product?.name ?? "Deleted product" }}
              </div>
              <div class="receipt-item-row">
                <span class="receipt-item-qty"
                  >${{ Number(item.price).toFixed(2) }} ×
                  {{ item.quantity }}</span
                >
                <span class="receipt-item-total"
                  >${{ (Number(item.price) * item.quantity).toFixed(2) }}</span
                >
              </div>
            </div>
          </div>

          <div class="receipt-divider"></div>
          <div class="receipt-totals">
            <div class="receipt-total-row">
              <span>Subtotal</span>
              <span>${{ Number(order.total_amount).toFixed(2) }}</span>
            </div>
            <div class="receipt-total-row">
              <span>Payment</span>
              <span>{{ paymentLabel(order.payment_method) }}</span>
            </div>
            <div
              v-if="
                order.payment_method === 'cash' &&
                Number(order.paid_amount) > Number(order.total_amount)
              "
              class="receipt-total-row"
            >
              <span>Cash Given</span
              ><span>${{ Number(order.paid_amount).toFixed(2) }}</span>
            </div>
            <div
              v-if="order.change_amount > 0"
              class="receipt-total-row receipt-change"
            >
              <span>Change</span
              ><span>${{ Number(order.change_amount).toFixed(2) }}</span>
            </div>
            <div v-if="order.payment_reference" class="receipt-total-row">
              <span>Ref</span><span>{{ order.payment_reference }}</span>
            </div>
          </div>
          <div class="receipt-divider"></div>
          <div class="receipt-grand">
            <span>TOTAL</span>
            <span>${{ Number(order.total_amount).toFixed(2) }}</span>
          </div>
          <div class="receipt-divider"></div>

          <div v-if="order.notes" class="receipt-notes">
            Note: {{ order.notes }}
          </div>
          <div v-if="order.bakong_hash" class="receipt-hash">
            KHQR: {{ order.bakong_hash.slice(0, 24) }}...
          </div>

          <div class="receipt-footer">
            <p>Thank you for your purchase! 🙏</p>
            <p>Please come again</p>
          </div>
        </div>

        <!-- Action buttons (no print) -->
        <div class="flex gap-3 mt-6 no-print">
          <button
            @click="printReceipt"
            class="flex-1 flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-bold py-3.5 rounded-2xl transition"
          >
            🖨️ Print Receipt
          </button>
          <router-link
            to="/products"
            class="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl no-underline transition"
          >
            Shop Again
          </router-link>
          <router-link
            to="/orders"
            class="flex-1 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3.5 rounded-2xl no-underline transition"
          >
            All Orders
          </router-link>
        </div>
      </div>
    </div>

    <!-- Payment proof lightbox -->
    <div
      v-if="showProofModal"
      @click="showProofModal = false"
      class="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4 no-print"
    >
      <img
        :src="order.payment_proof_url"
        class="max-w-full max-h-full rounded-2xl shadow-2xl"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import Navbar from "../components/layout/Navbar.vue";
import { useAuthStore } from "../stores/auth";
import { useToast } from "../composables/useToast";
import api from "../utils/axios";

const route = useRoute();
const auth = useAuthStore();
const toast = useToast();

const order = ref(null);
const loading = ref(true);
const updating = ref(false);
const showProofModal = ref(false);
const proofPreview = ref(null);
const proofFile = ref(null);

const updateForm = ref({
  status: "delivering",
  payment_reference: "",
});

const isStaff = computed(() => ["admin", "cashier"].includes(auth.user?.role));

onMounted(async () => {
  try {
    const res = await api.get(`/sales/${route.params.id}`);
    order.value = res.data.data;
    updateForm.value.status = order.value.status;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
});

// ── Status update ─────────────────────────────────────────
async function submitStatusUpdate() {
  updating.value = true
  try {
    const formData = new FormData()
    formData.append('status', updateForm.value.status)
    if (updateForm.value.payment_reference) {
      formData.append('payment_reference', updateForm.value.payment_reference)
    }
    if (proofFile.value) {
      formData.append('payment_proof', proofFile.value)
    }
    // ❌ Remove this line — no longer needed
    // formData.append('_method', 'PATCH')

    // ✅ Use POST directly
    const res = await api.post(`/sales/${order.value.id}/status`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    order.value = res.data.data
    toast.success('Order status updated! ✅')
    proofPreview.value = null
    proofFile.value    = null
  } catch (e) {
    toast.error('Failed to update order status.')
  } finally {
    updating.value = false
  }
}

function onProofSelected(e) {
  const file = e.target.files[0];
  if (!file) return;
  proofFile.value = file;
  proofPreview.value = URL.createObjectURL(file);
}

// ── Timeline ──────────────────────────────────────────────
const timelineSteps = [
  {
    key: "pending",
    icon: "🛒",
    label: "Order Placed",
    description: "Waiting for confirmation",
  },
  {
    key: "delivering",
    icon: "🚚",
    label: "Out for Delivery",
    description: "On the way to you",
  },
  {
    key: "paid",
    icon: "✅",
    label: "Payment Received",
    description: "Order complete",
  },
];

const statusOrder = ["pending", "delivering", "paid"];

function stepDone(stepKey) {
  if (order.value?.status === "cancelled") return stepKey === "pending";
  const current = statusOrder.indexOf(order.value?.status);
  const step = statusOrder.indexOf(stepKey);
  return step <= current;
}

const timelineProgress = computed(() => {
  const idx = statusOrder.indexOf(order.value?.status);
  if (idx <= 0) return "0%";
  if (idx === 1) return "50%";
  return "100%";
});

// ── Helpers ───────────────────────────────────────────────
function statusTitle(status) {
  if (status === "pending") return "Order Pending";
  if (status === "delivering") return "Out for Delivery";
  if (status === "paid") return "Payment Confirmed ✅";
  if (status === "cancelled") return "Order Cancelled";
  return status;
}

function statusDescription(status) {
  if (status === "pending")
    return "Your order is confirmed and being prepared.";
  if (status === "delivering") return "Your order is on its way!";
  if (status === "paid") return "Thank you! Your payment has been received.";
  if (status === "cancelled") return "This order has been cancelled.";
  return "";
}

function statusIcon(status) {
  if (status === "pending") return "🟡";
  if (status === "delivering") return "🚚";
  if (status === "paid") return "✅";
  if (status === "cancelled") return "❌";
  return "📦";
}

function statusBannerClass(status) {
  if (status === "pending")
    return "bg-yellow-50 border border-yellow-200 text-yellow-800";
  if (status === "delivering")
    return "bg-blue-50 border border-blue-200 text-blue-800";
  if (status === "paid")
    return "bg-green-50 border border-green-200 text-green-800";
  if (status === "cancelled")
    return "bg-red-50 border border-red-200 text-red-800";
  return "bg-gray-50 border border-gray-200 text-gray-800";
}

function paymentLabel(method) {
  if (method === "cash") return "Cash on Delivery";
  if (method === "khqr") return "KHQR Bakong";
  if (method === "khqr_usd") return "KHQR USD";
  if (method === "khqr_khr") return "KHQR KHR";
  return method;
}

function formatDate(dt) {
  if (!dt) return "";
  return new Date(dt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function printReceipt() {
  window.print();
}
</script>

<style>
.receipt-wrap {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 28px 32px;
  font-family: "Courier New", monospace;
  max-width: 380px;
  margin: 0 auto;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}
.receipt-header {
  text-align: center;
  margin-bottom: 8px;
}
.receipt-shop {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 2px;
}
.receipt-sub {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}
.receipt-invoice {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 2px;
}
.receipt-date {
  font-size: 11px;
  color: #9ca3af;
}
.receipt-status {
  font-size: 11px;
  font-weight: 700;
  margin-top: 4px;
  color: #374151;
}
.receipt-divider {
  border-top: 1px dashed #d1d5db;
  margin: 12px 0;
}
.receipt-items {
  font-size: 13px;
}
.receipt-item {
  margin-bottom: 8px;
}
.receipt-item-name {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 2px;
}
.receipt-item-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
}
.receipt-item-total {
  font-weight: 600;
  color: #111827;
}
.receipt-totals {
  font-size: 12px;
}
.receipt-total-row {
  display: flex;
  justify-content: space-between;
  padding: 3px 0;
  color: #374151;
}
.receipt-change {
  color: #16a34a;
  font-weight: 600;
}
.receipt-grand {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 700;
}
.receipt-notes {
  font-size: 11px;
  color: #6b7280;
  margin-top: 8px;
  font-style: italic;
}
.receipt-hash {
  font-size: 10px;
  color: #9ca3af;
  margin-top: 4px;
  word-break: break-all;
}
.receipt-footer {
  text-align: center;
  margin-top: 16px;
  font-size: 12px;
  color: #9ca3af;
  line-height: 1.6;
}

@media print {
  .no-print {
    display: none !important;
  }
  body {
    background: #fff !important;
  }
  .receipt-wrap {
    border: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    padding: 0 !important;
    max-width: 100% !important;
    margin: 0 !important;
  }
}
</style>
