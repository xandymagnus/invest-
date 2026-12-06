import assert from "node:assert/strict";
import test from "node:test";
import {
    calculateAccountBalance,
    createAccount,
    isAccountNameAvailable,
    removeAccount,
    updateAccount
} from "../../../frontend/src/features/accounts/models/accountModel.js";

test("creates uniquely identified accounts with validated values", () => {
    const accounts = [];
    const checking = createAccount(
        accounts,
        "  Main checking ",
        "checking",
        500,
        "#8a05be"
    );
    accounts.push(checking);
    const savings = createAccount(accounts, "Savings", "savings", 1000);

    assert.ok(checking.id);
    assert.notEqual(checking.id, savings.id);
    assert.ok(createAccount(accounts, "Reserve", "savings", 1e9 + 1));
    assert.deepEqual(
        { name: checking.name, type: checking.type, initialBalance: checking.initialBalance },
        { name: "Main checking", type: "checking", initialBalance: 500 }
    );
    assert.equal(createAccount(accounts, " main checking ", "checking", 0), null);
    assert.equal(createAccount(accounts, "Invalid", "bank", 0), null);
    assert.equal(createAccount(accounts, "Invalid", "checking", -1), null);
});

test("updates account details without changing its ID", () => {
    const accounts = [{
        id: "checking",
        name: "Checking",
        type: "checking",
        initialBalance: 100,
        color: "#19c98b"
    }];

    const updated = updateAccount(
        accounts,
        "checking",
        "Everyday",
        "savings",
        250,
        "#8a05be"
    );

    assert.deepEqual(updated, {
        id: "checking",
        name: "Everyday",
        type: "savings",
        initialBalance: 250,
        color: "#8a05be"
    });
    assert.equal(isAccountNameAvailable(accounts, "EVERYDAY"), false);
    assert.equal(isAccountNameAvailable(accounts, "Everyday", "checking"), true);
});

test("calculates account balance from its opening balance and linked transactions", () => {
    const account = { id: "checking", initialBalance: 500 };
    const transactions = [
        { accountId: "checking", type: "income", value: 200 },
        { accountId: "checking", type: "expense", value: 75 },
        { accountId: "savings", type: "income", value: 100 }
    ];

    assert.equal(calculateAccountBalance(account, transactions), 625);
});

test("deleting an account preserves and unassigns its transactions", () => {
    const accounts = [
        { id: "checking", name: "Checking" },
        { id: "savings", name: "Savings" }
    ];
    const transactions = [
        { id: "linked", accountId: "checking" },
        { id: "unrelated", accountId: "savings" }
    ];

    assert.equal(removeAccount(accounts, "checking", transactions).id, "checking");
    assert.deepEqual(transactions, [
        { id: "linked", accountId: null },
        { id: "unrelated", accountId: "savings" }
    ]);
    assert.deepEqual(accounts, [{ id: "savings", name: "Savings" }]);
});
