(async () => {
 
  const deviceIds = [
    "BMSINT_PP2",
    "BMSINT_PP3",
    "BMSINT_PP4",
    "BMSINT_PP5",
    "BMSINT_PP6",
    "BMSINT_PP7",
    "BMSINT_PP8",
    "BMSINT_PP9",
    "BMSINT_PP10",
    "BMSINT_PP11",
    "BMSINT_PP29",
    "BMSINT_PP12_N",
    "BMSINT_PP40",
    "BMSINT_PP41",
    "BMSINT_PP42",
    "ZMGBMS_Z1",
    "ZMGBMS_Z2",
    "ZMGBMS_Z3",
    "ZMGBMS_Z4",
    "ZMGBMS_Y1",
    "ZMGBMS_Y5",
    "ZMGBMS_AE6"
  ];
 
  const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));
 
  // WAIT FOR ELEMENT
  async function waitFor(fn, timeout = 15000) {
    const start = Date.now();
 
    while (Date.now() - start < timeout) {
      const result = fn();
 
      if (result) return result;
 
      await sleep(200);
    }
 
    throw new Error("Element not found - timeout");
  }
 
  // ANGULAR INPUT VALUE SETTER
  function setInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    ).set;
 
    setter.call(input, value);
 
    input.dispatchEvent(
      new Event("input", { bubbles: true })
    );
  }
 
  // FIND EXACT DEVICE ROW
  function findExactDevice(id) {
    return [...document.querySelectorAll("tbody tr")].find(row => {
      const deviceLink = row.querySelector("td:nth-child(2) a");
 
      return deviceLink &&
        deviceLink.textContent.trim() === id;
    });
  }
 
  // CLICK DEVICES NAVIGATION
  async function openDevicesPage() {
    console.log("Opening Devices page...");
 
    const devicesLink = await waitFor(() =>
      [...document.querySelectorAll("a.nav-link")].find(link =>
        link.getAttribute("href") === "/devices"
      )
    );
 
    devicesLink.click();
 
    await waitFor(() =>
      document.querySelector(
        'input[placeholder="Search Devices ..."]'
      )
    );
 
    await sleep(800);
 
    console.log("Devices page opened.");
  }
 
  // SEARCH DEVICE
  async function searchDevice(id) {
    const searchInput = await waitFor(() =>
      document.querySelector(
        'input[placeholder="Search Devices ..."]'
      )
    );
 
    searchInput.focus();
 
    setInputValue(searchInput, id);
 
    await sleep(400);
 
    searchInput.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true
      })
    );
 
    searchInput.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true
      })
    );
 
    const exactRow = await waitFor(
      () => findExactDevice(id),
      15000
    );
 
    console.log("Exact device found:", id);
 
    return exactRow;
  }
 
  // ASSIGN DEMO ORGANISATION
  async function assignDemo(id) {
 
    console.log("--------------------------------");
    console.log("Processing device:", id);
 
    // STEP 1: SEARCH DEVICE
    const row = await searchDevice(id);
 
    // STEP 2: CLICK EXACT DEVICE ID
    const deviceLink = row.querySelector(
      "td:nth-child(2) a"
    );
 
    deviceLink.click();
 
    await sleep(700);
 
    console.log("Device selected:", id);
 
    // STEP 3: CLICK ASSIGN NEW ORGANISATION
    const assignButton = await waitFor(() =>
      [...document.querySelectorAll("button")].find(button =>
        button.textContent.trim() ===
        "Assign New Organisation"
      )
    );
 
    assignButton.click();
 
    await sleep(500);
 
    console.log("Assign Organisation opened.");
 
    // STEP 4: ENTER DEMO
    const organisationInput = await waitFor(() =>
      document.querySelector(
        'input[name="organisation"][placeholder="Select Organisation"]'
      )
    );
 
    organisationInput.focus();
 
    setInputValue(organisationInput, "DEMO");
 
    await sleep(700);
 
    // STEP 5: CLICK EXACT DEMO OPTION
    const demoOption = await waitFor(() =>
      [...document.querySelectorAll("span.mat-option-text")]
        .find(option =>
          option.textContent.trim() === "DEMO"
        )
    );
 
    demoOption.click();
 
    await sleep(500);
 
    console.log("DEMO organisation selected.");
 
    // STEP 6: CLICK SUBMIT
    const submitButton = await waitFor(() =>
      [...document.querySelectorAll("button")].find(button =>
        button.textContent.trim() === "Submit" &&
        !button.disabled
      )
    );
 
    submitButton.click();
 
    await sleep(1500);
 
    console.log("Submit clicked for:", id);
 
    // STEP 7: CLICK DEVICES ICON AGAIN
    await openDevicesPage();
 
    console.log("Ready for next device:", id);
  }
 
  // MAIN AUTOMATION
  const completed = [];
  const failed = [];
 
  for (const id of deviceIds) {
 
    try {
 
      await assignDemo(id);
 
      completed.push(id);
 
      console.log("SUCCESS:", id);
 
    } catch (error) {
 
      console.error("FAILED:", id, error);
 
      failed.push({
        device: id,
        error: error.message
      });
 
      // Stop if any device fails
      break;
    }
  }
 
  // FINAL REPORT
  console.log("================================");
  console.log("AUTOMATION FINISHED");
  console.log("================================");
 
  console.log("Successfully processed:", completed);
  console.log("Failed devices:", failed);
 
  console.log(
    "Total successful:",
    completed.length
  );
 
  console.log(
    "Total failed:",
    failed.length
  );
 
})();
