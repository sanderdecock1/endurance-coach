"""Sign in to Garmin for the coach in the cloud. setup.py starts it with the right libraries: python setup.py --window garmin-cloud
Writes garmin_tokens.json to the folder it is given. The password is only sent to Garmin and never kept."""
import getpass, sys


def main(folder):
    from garminconnect import Garmin
    email = input("Email: ").strip(); g = Garmin(email=email, password=getpass.getpass("Password (you will not see it while typing): "), prompt_mfa=lambda: input("Code from Garmin: ").strip())
    print("\nSigning in. This can take two minutes, because it tries several ways. A line with 429 is not a problem as long as it goes on.\n")
    try: g.client.login(g.username, g.password, prompt_mfa=g.prompt_mfa)
    except Exception as e: print(f"Garmin said no: {type(e).__name__}: {e}"); return 1
    finally: g.password = None
    if not g.client.di_refresh_token: print("Garmin let you in, but gave no lasting access."); return 1
    g.client.dump(folder); return 0


if __name__ == "__main__": sys.exit(main(sys.argv[1]))
