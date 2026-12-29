import { lazygit, startTestNeovim } from "./test-utils.js"

describe("toggle_for_file", () => {
  it("can display the history for a single file", () => {
    cy.visit("/")

    startTestNeovim({ filename: "fakegitrepo/file.txt" }).then(nvim => {
      nvim.runBlockingShellCommand({
        command: "cd fakegitrepo && git add file.txt && git commit -a -m 'initial commit'",
      })
      nvim.runBlockingShellCommand({
        command: "cd $HOME/fakegitrepo && echo 'file2-contents' > file2.txt",
      })
      nvim.runExCommand({ command: "edit %:h/file2.txt" })
      cy.contains("file2-contents")

      // opening lazygit for a single file should keep the "repo" lazygit
      // active. the single file lazygit should also be closeable with
      // rightarrow without disturbing the "repo" lazygit

      {
        // manipulate the repoLevelLazygit
        cy.typeIntoTerminal("{rightarrow}")
        cy.contains(lazygit.keybindingsMessage)

        // the commit for the first file should be visible
        cy.contains("initial commit")
        // set up some state for the repoLevelLazygit by hiding the command log
        cy.contains("Command log")
        cy.typeIntoTerminal("@")
        cy.contains("Toggle show/hide command log")
        cy.typeIntoTerminal("{enter}")
        cy.contains("Command log").should("not.exist")

        cy.typeIntoTerminal("{rightarrow}")
        cy.contains("initial commit").should("not.exist")
      }

      {
        // manipulate the fileLevelLazygit
        cy.typeIntoTerminal(" gl")

        // the Commits/Reflog pane should be visible
        cy.contains("Reflog")
        // we're at the commits view in the single file lazygit. Move to the next view.
        cy.contains("Commits")
        cy.contains("Stash").should("not.exist")
        cy.contains("Filtering by")
        cy.contains("initial commit").should("not.exist")
        cy.typeIntoTerminal("l") // move
        cy.contains("Commits").should("not.exist")
        cy.contains("Stash")
      }

      // toggle it to hide it
      cy.typeIntoTerminal("{rightarrow}")
      cy.contains("Stash").should("not.exist")

      {
        // toggle the fileLevelLazygit back and close it
        cy.typeIntoTerminal(" gl")
        cy.contains("Stash") // should still be visible
        cy.typeIntoTerminal("q")
        cy.contains("Stash").should("not.exist")
      }

      {
        // manipulate the repoLevelLazygit again
        cy.typeIntoTerminal("{rightarrow}")
        cy.contains(lazygit.keybindingsMessage)
        cy.contains("Command log").should("not.exist") // should still be hidden (not closed)
      }
    })
  })

  it("can start toggle_for_file in a different screen mode", () => {
    cy.visit("/")

    startTestNeovim({
      filename: "fakegitrepo/file.txt",
      startupScriptModifications: ["map_key_to_start_lazygit_in_normal_screen_mode.lua"],
    }).then(nvim => {
      nvim.runBlockingShellCommand({
        command: "git add file.txt && git commit -a -m 'initial commit'",
        cwdRelative: "fakegitrepo",
      })

      cy.typeIntoTerminal(" lF")

      // the normal screen mode should have been applied
      cy.contains("Worktrees")
    })
  })
})
