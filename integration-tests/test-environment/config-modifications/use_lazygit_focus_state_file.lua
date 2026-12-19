vim.env.LAZYGIT_FOCUS_STATE_FILE = vim.fn.stdpath("config")
  .. "/lazygit-focus-state"

function _G.get_lazygit_focus_state()
  local f = assert(io.open(vim.env.LAZYGIT_FOCUS_STATE_FILE))
  local s = f:read("*a")
  f:close()
  return s
end
