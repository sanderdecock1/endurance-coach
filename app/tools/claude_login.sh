# Sourced by the unattended tasks. Uses the long-lived sign-in when you saved one, else the normal sign-in of this computer.
# Make it once in an ordinary terminal:  claude setup-token   -> put the token in ~/.training/secrets/claude_token.txt
_tok="$SEC/claude_token.txt"
if [ -s "$_tok" ]; then export CLAUDE_CODE_OAUTH_TOKEN="$(tr -d '[:space:]' < "$_tok")"; echo "sign-in: long-lived token"; else echo "sign-in: the normal one of this computer (no claude_token.txt)"; fi
unset _tok
