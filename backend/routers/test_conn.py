# test_conn.py
import ssl, traceback, certifi
from pymongo import MongoClient

uri = "mongodb+srv://<USER>:<PW>@ac-wowtlgp.tb6bhff.mongodb.net/<DB>?retryWrites=true&w=majority"

print("Python:", __import__("sys").version.replace("\n"," "))
print("OpenSSL:", ssl.OPENSSL_VERSION)
try:
    client = MongoClient(uri,
                         tls=True,
                         tlsCAFile=certifi.where(),
                         serverSelectionTimeoutMS=20000)
    print("Pinging...")
    print(client.admin.command("ping"))
    print("SUCCESS (cert validated)")
except Exception:
    print("ERROR (cert validated):")
    traceback.print_exc()

# Now try allowing invalid certs (debug only)
try:
    client2 = MongoClient(uri,
                          tls=True,
                          tlsAllowInvalidCertificates=True,
                          serverSelectionTimeoutMS=20000)
    print("Pinging with tlsAllowInvalidCertificates=True ...")
    print(client2.admin.command("ping"))
    print("SUCCESS (tlsAllowInvalidCertificates)")
except Exception:
    print("ERROR (tlsAllowInvalidCertificates):")
    traceback.print_exc()
