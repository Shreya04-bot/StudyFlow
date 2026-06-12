from tinydb import TinyDB, Query
import os

DB_PATH = os.environ.get("DB_PATH", "./studyflow_db.json")

db = TinyDB(DB_PATH)

subjects_table = db.table("subjects")
bookmarks_table = db.table("bookmarks")
sessions_table = db.table("sessions")
files_table = db.table("files")

Item = Query()
