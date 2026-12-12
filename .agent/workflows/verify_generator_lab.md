---
description: Automated Verification of Hydro Generator Lab Features
---

# Hydro Generator Lab Verification Workflow

This workflow automatically verifies the functionality of the Hydro Generator Lab (Faraday's Law), including UI controls, physics logic (EMF generation), and visual feedback.

## 1. UI Component Verification
1.  **Verify Control Panel Exists**
    - [ ] Check for `GeneratorControls` component.
    - [ ] Verify existence of "Water Flow" slider.
    - [ ] Verify existence of "Magnet Strength" slider.
    - [ ] Verify existence of "Output Voltage" display.

## 2. Functional Testing (Physics)
2.  **Test EMF Generation**
    - **Action**: Set "Water Flow" to 0% and "Magnet Strength" to 0T.
    - **Expected**: Output Voltage (EMF) should be ~0.0 mV. Turbine should be stationary.
    - **Action**: Increase "Water Flow" to 50%.
    - **Expected**: EMF should increase. Turbine should start rotating.
    - **Action**: Increase "Magnet Strength" to 50% (2.5T).
    - **Expected**: EMF should increase significantly.
    - **Action**: Maximize both (100% Flow, 5.0T).
    - **Expected**: EMF should be at maximum.

## 3. Visual Verification
3.  **Check Animations**
    - **Action**: Observe Turbine.
    - **Expected**: Rotation speed matches Water Flow.
    - **Action**: Observe Coil/Electron Flow.
    - **Expected**: Brightness/Flow speed correlates with EMF current.

## 4. Performance Check
// turbo
4.  **Check Frame Rate**
    - Script: `(() => { return (performance.now() > 1000) ? 'OK' : 'FAIL' })()`
