import type { RunLuaCodeOutput } from "@tui-sandbox/library/server"

import type { MyTestDirectoryFile } from "../../MyTestDirectory.js"
import type { MyStartNeovimServerArguments, NeovimContext } from "../support/tui-sandbox.js"

export const fakeGitRepoFileText = "fake-git-repository-file-contents-71f64aabd056"

export const lazygitWasClosedMessage = "tsugit.nvim: lazygit closed for"

/** lazygit guesses what editor should be used based on these variables
 * (https://github.com/jesseduffield/lazygit/blob/b289ceba9cf68f8ac9119aad095ce656e355bd0a/pkg/commands/git_commands/file.go?plain=1#L83-L98),
 * but tsugit.nvim makes sure neovim is used so files can be opened in neovim
 * from lazygit.
 */
const unsetEditorEnvironmentVariables = {
  GIT_EDITOR: "nano",
  VISUAL: "nano",
  EDITOR: "nano",
}

export function initializeGitRepositoryInDirectory(relativePath: MyTestDirectoryFile = "fakegitrepo"): void {
  cy.nvim_runBlockingShellCommand({
    command: `git init`,
    cwdRelative: relativePath,
  }).and(result => {
    assert(result.type === "success", "Failed to initialize git repository")
  })
}

export function assertCurrentBufferName(name: MyTestDirectoryFile): Cypress.Chainable<RunLuaCodeOutput> {
  return cy.nvim_runLuaCode({ luaCode: `return vim.api.nvim_buf_get_name(0)` }).then(result => {
    expect(result.value).to.match(new RegExp(name))
  })
}

export function waitForFormattingToHaveCompleted(nvim: NeovimContext): Cypress.Chainable<RunLuaCodeOutput> {
  return nvim.waitForLuaCode({
    luaAssertion: `assert (_G.tsugit_formatting_done == true)`,
  })
}

export function sendNeovimFocusedEvent(nvim: NeovimContext): Cypress.Chainable<RunLuaCodeOutput> {
  return nvim.runLuaCode({ luaCode: `vim.api.nvim_exec_autocmds("FocusGained", {})` })
}

export function sendNeovimUnfocusedEvent(nvim: NeovimContext): Cypress.Chainable<RunLuaCodeOutput> {
  return nvim.runLuaCode({ luaCode: `vim.api.nvim_exec_autocmds("FocusLost", {})` })
}

export const assertLazygitIsFocused = (nvim: NeovimContext): Cypress.Chainable<RunLuaCodeOutput> =>
  nvim.waitForLuaCode({ luaAssertion: `assert(_G.get_lazygit_focus_state() == "focused")` })

export const assertLazygitIsUnfocused = (nvim: NeovimContext): Cypress.Chainable<RunLuaCodeOutput> =>
  nvim.waitForLuaCode({ luaAssertion: `assert(_G.get_lazygit_focus_state() == "unfocused")` })

export const startTestNeovim = (args?: MyStartNeovimServerArguments): Cypress.Chainable<NeovimContext> =>
  cy
    .startNeovim({
      ...args,
      startupScriptModifications: [
        ...(args?.startupScriptModifications ?? []),
        // all tests need to know the focus state of lazygit
        "use_lazygit_focus_state_file.lua",
      ],
      additionalEnvironmentVariables: {
        ...args?.additionalEnvironmentVariables,
        ...unsetEditorEnvironmentVariables,
      },
    })
    .then(nvim => {
      cy.contains(fakeGitRepoFileText)
      initializeGitRepositoryInDirectory()
      return cy.wrap(nvim)
    })

export const lazygit = {
  filesPane: "Stash:",
  branchesPane: "Checkout:",
  keybindingsMessage: "Keybindings",
} as const
