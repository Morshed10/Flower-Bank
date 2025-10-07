
let balance = 0;
let transactions = [];

// Initialize the app
document.addEventListener('DOMContentLoaded', function () {
    updateBalance();
    setupTabEvents();
    setupAmountButtons();
    updateRecentTransactions();
});

// Tab navigation
function setupTabEvents() {
    document.getElementById('dashboardTab').addEventListener('click', () => showSection('dashboard'));
    document.getElementById('addMoneyTab').addEventListener('click', () => showSection('addMoney'));
    document.getElementById('withdrawTab').addEventListener('click', () => showSection('withdrawMoney'));
    document.getElementById('historyTab').addEventListener('click', () => showSection('history'));
}

// Quick amount buttons
function setupAmountButtons() {
    document.querySelectorAll('.amount-btn').forEach(button => {
        button.addEventListener('click', function () {
            const amount = this.getAttribute('data-amount');
            const activeSection = document.querySelector('section:not(.hidden)').id;

            if (activeSection === 'addMoney') {
                document.getElementById('addAmount').value = amount;
            } else if (activeSection === 'withdrawMoney') {
                document.getElementById('withdrawAmount').value = amount;
            }
        });
    });
}

// Section Show/Hide
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll("section").forEach(sec => {
        sec.classList.add("hidden");
        sec.classList.remove("fade-in");
    });

    // Show selected section
    const activeSection = document.getElementById(sectionId);
    activeSection.classList.remove("hidden");
    setTimeout(() => activeSection.classList.add("fade-in"), 10);

    // Update tab styles
    document.querySelectorAll('[id$="Tab"]').forEach(tab => {
        tab.classList.remove('text-purple-600', 'border-purple-600', 'bg-white');
        tab.classList.add('text-gray-500');
    });

    document.getElementById(sectionId + 'Tab').classList.add('text-purple-600', 'border-purple-600', 'bg-white');
    document.getElementById(sectionId + 'Tab').classList.remove('text-gray-500');

    // Update recent transactions if showing dashboard
    if (sectionId === 'dashboard') {
        updateRecentTransactions();
    }
}

// Add Money
function addMoney() {
    const amountInput = document.getElementById("addAmount");
    const error = document.getElementById("addError");
    let amount = parseFloat(amountInput.value);

    if (isNaN(amount) || amount <= 0) {
        error.textContent = "⚠️ Please enter a valid positive number!";
        return;
    }

    balance += amount;
    updateBalance();
    logTransaction("Deposit", amount);
    amountInput.value = "";
    error.textContent = "";
    showSection("dashboard");

    // Show success message
    showNotification(`Successfully added ৳${amount} to your account`, 'success');
}

// Withdraw Money
function withdrawMoney() {
    const amountInput = document.getElementById("withdrawAmount");
    const error = document.getElementById("withdrawError");
    let amount = parseFloat(amountInput.value);

    if (isNaN(amount) || amount <= 0) {
        error.textContent = "⚠️ Please enter a valid positive number!";
        return;
    }

    if (amount > balance) {
        error.textContent = "⚠️ Insufficient balance!";
        return;
    }

    balance -= amount;
    updateBalance();
    logTransaction("Withdrawal", amount);
    amountInput.value = "";
    error.textContent = "";
    showSection("dashboard");

    // Show success message
    showNotification(`Successfully withdrew ৳${amount} from your account`, 'success');
}

// Update Balance Display
function updateBalance() {
    document.getElementById("balance").textContent = balance.toFixed(2);
}

// Log Transaction
function logTransaction(type, amount) {
    const date = new Date().toLocaleString();
    transactions.unshift({ date, type, amount, balance: balance.toFixed(2) });

    updateTransactionHistory();
    updateRecentTransactions();
}

// Update Transaction History Table
function updateTransactionHistory() {
    const historyList = document.getElementById("historyList");
    const emptyHistory = document.getElementById("emptyHistory");

    historyList.innerHTML = "";

    if (transactions.length === 0) {
        emptyHistory.style.display = "block";
        return;
    }

    emptyHistory.style.display = "none";

    transactions.forEach(trx => {
        const row = document.createElement("tr");
        row.className = "transaction-row";

        const typeClass = trx.type === "Deposit" ? "text-green-600" : "text-red-600";
        const icon = trx.type === "Deposit" ? "fa-arrow-down" : "fa-arrow-up";

        row.innerHTML = `
          <td class="p-3 text-sm">${trx.date}</td>
          <td class="p-3"><span class="${typeClass}"><i class="fas ${icon} mr-1"></i> ${trx.type}</span></td>
          <td class="p-3 font-medium">৳${trx.amount.toFixed(2)}</td>
          <td class="p-3">৳${trx.balance}</td>
        `;

        historyList.appendChild(row);
    });
}

// Update Recent Transactions
function updateRecentTransactions() {
    const recentContainer = document.getElementById("recentTransactions");
    const noTransactions = document.getElementById("noTransactions");

    // Clear previous content
    recentContainer.innerHTML = "";

    if (transactions.length === 0) {
        noTransactions.style.display = "block";
        recentContainer.appendChild(noTransactions);
        return;
    }

    noTransactions.style.display = "none";

    // Show only the 3 most recent transactions
    const recentTransactions = transactions.slice(0, 3);

    recentTransactions.forEach(trx => {
        const transactionEl = document.createElement("div");
        transactionEl.className = "flex justify-between items-center p-3 border-b border-gray-200 last:border-b-0";

        const typeClass = trx.type === "Deposit" ? "text-green-600 bg-green-100" : "text-red-600 bg-red-100";
        const icon = trx.type === "Deposit" ? "fa-arrow-down" : "fa-arrow-up";

        transactionEl.innerHTML = `
          <div class="flex items-center">
            <div class="w-10 h-10 rounded-full ${typeClass} flex items-center justify-center mr-3">
              <i class="fas ${icon}"></i>
            </div>
            <div>
              <p class="font-medium">${trx.type}</p>
              <p class="text-xs text-gray-500">${trx.date}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="font-medium">৳${trx.amount.toFixed(2)}</p>
            <p class="text-xs text-gray-500">Balance: ৳${trx.balance}</p>
          </div>
        `;

        recentContainer.appendChild(transactionEl);
    });
}

// Show notification
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-xl text-white max-w-sm z-50 transition-all duration-300 transform translate-x-full ${type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`;
    notification.innerHTML = `
        <div class="flex items-center">
          <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>
          <span>${message}</span>
        </div>
      `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 10);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}