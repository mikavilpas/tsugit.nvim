---@module "lazy"

vim.env.EDITOR = "nvim"
vim.env.VISUAL = "nvim"

-- install the following plugins
---@type LazySpec
local plugins = {
  {
    "folke/snacks.nvim",
    -- renovate: datasource=github-releases depName=folke/snacks.nvim
    version = "v2.32.0",
    lazy = true,
  },
  {
    -- Open files and command output from wezterm, kitty, and neovim terminals in
    -- your current neovim instance
    "https://github.com/willothy/flatten.nvim",
    -- renovate: datasource=git-refs packageName=https://github.com/willothy/flatten.nvim
    commit = "d92ca41e9c330f45c1b854a80c89c8488a9d730c",
    -- Ensure that it runs first to minimize delay when opening file from terminal
    lazy = false,
    priority = 1001,
    enabled = true,
    config = true,
  },
  {
    "mikavilpas/tsugit.nvim",
    -- for tests, always use the code from this repository
    dir = "../..",
    -- loading on VeryLazy is required so that lazygit can be shown when
    -- COMMIT_EDITMSG is closed. If setup() is not called, the autocmd for
    -- opening lazygit will not be registered at all.
    event = "VeryLazy",
    keys = {
      {
        "<right>",
        function()
          require("tsugit").toggle()
        end,
        { silent = true },
      },
      {
        "<leader>gl",
        mode = { "n", "v" },
        function()
          -- open lazygit history for the current file
          local absolutePath = vim.api.nvim_buf_get_name(0)
          require("tsugit").toggle_for_file(absolutePath)
        end,
        { silent = true },
      },
    },
    -- NOTE: opts is required so that setup() is called
    ---@type tsugit.UserConfig
    opts = {
      debug = true,
    },
  },
  {
    "catppuccin/nvim",
    name = "catppuccin",
    priority = 1000,
    -- renovate: datasource=github-releases depName=catppuccin/nvim
    version = "v2.0.0",
  },
}

return plugins
