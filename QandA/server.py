#!/usr/bin/env python3
from http import cookies
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse
import json
import mimetypes
import os
import secrets
import threading
import time


ROOT = Path(__file__).resolve().parent
DATA_PATH = Path(os.environ.get("QANDA_DATA", ROOT / "data.json"))
PORT = int(os.environ.get("PORT", "8000"))
ONLINE_WINDOW = 5 * 60
LIKE_REWARD_WINDOW = 3 * 24 * 60 * 60
BOOST_COST = 100
BOOST_SECONDS = 60 * 60
PROFILE_CHANGE_COST = 30
POST_COLOR_APPLY_COST = 100
DB_LOCK = threading.Lock()

CATEGORIES = [
    "Programming",
    "Technology",
    "AI",
    "Math",
    "Science",
    "Study",
    "School",
    "Language",
    "Career",
    "Business",
    "Design",
    "Gaming",
    "Life",
    "Other",
]

ONLINE_COLORS = [
    {"id": "green", "nameEn": "Green", "nameJa": "グリーン", "color": "#1f8f4d", "price": 0},
    {"id": "blue", "nameEn": "Blue", "nameJa": "ブルー", "color": "#2563eb", "price": 100},
    {"id": "rose", "nameEn": "Rose", "nameJa": "ローズ", "color": "#be3455", "price": 250},
    {"id": "gold", "nameEn": "Gold", "nameJa": "ゴールド", "color": "#d89122", "price": 1000},
    {"id": "violet", "nameEn": "Violet", "nameJa": "バイオレット", "color": "#7c3aed", "price": 2500},
    {"id": "cyan", "nameEn": "Cyan", "nameJa": "シアン", "color": "#0891b2", "price": 5000},
    {"id": "red", "nameEn": "Red", "nameJa": "レッド", "color": "#d95f50", "price": 10000},
    {"id": "cyan-magenta", "nameEn": "Cyan / Magenta", "nameJa": "シアン / マゼンタ", "color": "#0891b2", "price": 3500, "animation": "qanda-online-cyan-magenta 3.8s ease-in-out infinite"},
    {"id": "turquoise-sunset", "nameEn": "Turquoise Blue / Sunset Orange", "nameJa": "ターコイズブルー / サンセットオレンジ", "color": "#12b8c8", "price": 5000, "animation": "qanda-online-turquoise-sunset 4s ease-in-out infinite"},
    {"id": "lavender-lemon", "nameEn": "Lavender / Lemon Yellow", "nameJa": "ラベンダー / レモンイエロー", "color": "#a78bfa", "price": 7500, "animation": "qanda-online-lavender-lemon 4.2s ease-in-out infinite"},
    {"id": "mint-salmon", "nameEn": "Mint Green / Salmon Pink", "nameJa": "ミントグリーン / サーモンピンク", "color": "#62d6a4", "price": 10000, "animation": "qanda-online-mint-salmon 4.4s ease-in-out infinite"},
]

POST_COLORS = [
    {"id": "paper", "nameEn": "Paper", "nameJa": "ペーパー", "bg": "#fffdf9", "border": "#ddd7cc", "price": 0},
    {"id": "mint", "nameEn": "Mint", "nameJa": "ミント", "bg": "#eefaf3", "border": "#8bcfa8", "price": 1000},
    {"id": "blush", "nameEn": "Blush", "nameJa": "ブラッシュ", "bg": "#fff1f3", "border": "#f2a7b5", "price": 2500},
    {"id": "sky", "nameEn": "Sky", "nameJa": "スカイ", "bg": "#eef6ff", "border": "#93c5fd", "price": 5000},
    {"id": "gold", "nameEn": "Gold", "nameJa": "ゴールド", "bg": "#fff7df", "border": "#e4b64b", "price": 10000},
    {"id": "lavender", "nameEn": "Lavender", "nameJa": "ラベンダー", "bg": "#f5f0ff", "border": "#c4b5fd", "price": 25000},
    {"id": "sunset", "nameEn": "Sunset", "nameJa": "サンセット", "bg": "#fff0e8", "border": "#fb923c", "price": 50000},
    {"id": "premium", "nameEn": "Premium", "nameJa": "プレミアム", "bg": "#fff8e8", "border": "#d4af37", "price": 100000},
    {"id": "cyan-magenta", "nameEn": "Cyan / Magenta", "nameJa": "シアン / マゼンタ", "bg": "#eefbff", "border": "#0891b2", "price": 10000, "animation": "qanda-online-cyan-magenta 3.8s ease-in-out infinite"},
    {"id": "turquoise-sunset", "nameEn": "Turquoise Blue / Sunset Orange", "nameJa": "ターコイズブルー / サンセットオレンジ", "bg": "#effdfb", "border": "#12b8c8", "price": 25000, "animation": "qanda-online-turquoise-sunset 4s ease-in-out infinite"},
    {"id": "lavender-lemon", "nameEn": "Lavender / Lemon Yellow", "nameJa": "ラベンダー / レモンイエロー", "bg": "#faf5ff", "border": "#a78bfa", "price": 50000, "animation": "qanda-online-lavender-lemon 4.2s ease-in-out infinite"},
    {"id": "mint-salmon", "nameEn": "Mint Green / Salmon Pink", "nameJa": "ミントグリーン / サーモンピンク", "bg": "#f0fdf4", "border": "#62d6a4", "price": 100000, "animation": "qanda-online-mint-salmon 4.4s ease-in-out infinite"},
]


def now():
    return int(time.time())


def today_key():
    return time.strftime("%Y-%m-%d", time.gmtime())


def default_db():
    return {
        "users": [
            {
                "id": 1,
                "login_id": "demo",
                "name": "Demo User",
                "icon": "",
                "password": "password123",
                "tokens": 120,
                "is_admin": True,
                "banned": False,
                "timeout_until": 0,
                "last_seen_at": 0,
                "profile_change_free_used": False,
                "online_color": "green",
                "owned_online_colors": ["green"],
                "post_color": "paper",
                "owned_post_colors": ["paper"],
                "created_at": now(),
            }
        ],
        "questions": [],
        "answers": [],
        "choices": [],
        "likes": {},
        "like_rewards": {},
        "subscriptions": {},
        "dms": [],
        "dm_reads": {},
        "rank_rewards": {},
        "site_message": {"id": "", "message": ""},
        "admin_password": "RATGPT",
        "ip_bans": [],
    }


def load_db():
    if not DATA_PATH.exists():
        db = default_db()
        save_db(db)
        return db
    with DATA_PATH.open("r", encoding="utf-8") as fh:
        db = json.load(fh)
    base = default_db()
    for key, value in base.items():
        db.setdefault(key, value)
    db["users"] = [normalize_user(user) for user in db["users"] if not user.get("banned")]
    return db


def save_db(db):
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp = DATA_PATH.with_suffix(".tmp")
    with tmp.open("w", encoding="utf-8") as fh:
        json.dump(db, fh, ensure_ascii=False, indent=2)
    tmp.replace(DATA_PATH)


def next_id(items):
    return max([int(item.get("id", 0)) for item in items] or [0]) + 1


def safe_photo(value):
    text = str(value or "").strip()
    return text if text.startswith(("data:image/png;base64,", "data:image/jpeg;base64,", "data:image/jpg;base64,", "data:image/webp;base64,", "data:image/gif;base64,")) else ""


def catalog_id(catalog, item_id, fallback):
    ids = {item["id"] for item in catalog}
    return item_id if item_id in ids else fallback


def owned_ids(value, default_id, catalog):
    ids = list(dict.fromkeys([default_id] + [str(item) for item in (value if isinstance(value, list) else [])]))
    valid = {item["id"] for item in catalog}
    return [item for item in ids if item in valid]


def normalize_user(user):
    user = dict(user)
    user["login_id"] = str(user.get("login_id") or user.get("name") or f"user{user.get('id', '')}").strip()
    user["name"] = str(user.get("name") or user["login_id"]).strip()
    user["icon"] = safe_photo(user.get("icon"))
    user["tokens"] = int(user.get("tokens") or 0)
    user["last_seen_at"] = int(user.get("last_seen_at") or 0)
    user["timeout_until"] = int(user.get("timeout_until") or 0)
    user["profile_change_free_used"] = bool(user.get("profile_change_free_used"))
    user["online_color"] = catalog_id(ONLINE_COLORS, str(user.get("online_color") or "green"), "green")
    user["owned_online_colors"] = owned_ids(user.get("owned_online_colors"), "green", ONLINE_COLORS)
    user["post_color"] = catalog_id(POST_COLORS, str(user.get("post_color") or "paper"), "paper")
    user["owned_post_colors"] = owned_ids(user.get("owned_post_colors"), "paper", POST_COLORS)
    return user


def is_online(user):
    return now() - int(user.get("last_seen_at") or 0) <= ONLINE_WINDOW


def subscriber_count(db, author_id):
    target = int(author_id or 0)
    count = 0
    for ids in db["subscriptions"].values():
        if target in [int(item) for item in ids]:
            count += 1
    return count


def public_user(db, user, private=False):
    if not user:
        return None
    data = {key: value for key, value in user.items() if key != "password"}
    if not private:
        data.pop("login_id", None)
    data.update(
        {
            "name": str(user.get("name") or user.get("login_id") or "Deleted user"),
            "icon": safe_photo(user.get("icon")),
            "online": is_online(user),
            "online_color": catalog_id(ONLINE_COLORS, str(user.get("online_color") or "green"), "green"),
            "post_color": catalog_id(POST_COLORS, str(user.get("post_color") or "paper"), "paper"),
            "subscriber_count": subscriber_count(db, user.get("id")),
        }
    )
    return data


def user_by_id(db, user_id):
    return next((user for user in db["users"] if int(user.get("id")) == int(user_id) and not user.get("banned")), None)


def like_key(target_type, target_id):
    return f"{target_type}:{int(target_id)}"


def public_like_info(db, current_user, target_type, target_id):
    liked_users = [int(item) for item in db["likes"].get(like_key(target_type, target_id), [])]
    current_id = int(current_user["id"]) if current_user else 0
    return {"like_count": len(liked_users), "liked": bool(current_id and current_id in liked_users)}


def subscriptions_for(db, user_id):
    return set(int(item) for item in db["subscriptions"].get(str(int(user_id or 0)), []))


def active_boost_until(question):
    until = int(question.get("boost_until") or 0)
    return until if until > now() else 0


def public_question(db, current_user, question):
    author = user_by_id(db, question.get("user_id"))
    answers = [answer for answer in db["answers"] if int(answer.get("question_id")) == int(question.get("id")) and not answer.get("hidden")]
    likes = public_like_info(db, current_user, "question", question.get("id"))
    subscribed = bool(current_user and int(question.get("user_id")) in subscriptions_for(db, current_user.get("id")))
    return {
        **question,
        "author_id": int(author["id"]) if author else 0,
        "author": str(author.get("name") or "Deleted user") if author else "Deleted user",
        "author_icon": safe_photo(author.get("icon")) if author else "",
        "author_online": is_online(author) if author else False,
        "author_subscriber_count": subscriber_count(db, author.get("id")) if author else 0,
        "author_online_color": catalog_id(ONLINE_COLORS, str(author.get("online_color") or "green"), "green") if author else "green",
        "post_color": catalog_id(POST_COLORS, str(question.get("post_color") or "paper"), "paper"),
        "photo": safe_photo(question.get("photo")),
        "answer_count": len(answers),
        "like_count": likes["like_count"],
        "liked": likes["liked"],
        "is_boosted": bool(active_boost_until(question)),
        "boost_until": active_boost_until(question),
        "subscribed_author": subscribed,
    }


def public_answer(db, current_user, answer):
    author = user_by_id(db, answer.get("user_id"))
    question = next((item for item in db["questions"] if int(item.get("id")) == int(answer.get("question_id"))), None)
    likes = public_like_info(db, current_user, "answer", answer.get("id"))
    return {
        **answer,
        "author_id": int(author["id"]) if author else 0,
        "author": str(author.get("name") or "Deleted user") if author else "Deleted user",
        "author_icon": safe_photo(author.get("icon")) if author else "",
        "author_online": is_online(author) if author else False,
        "author_subscriber_count": subscriber_count(db, author.get("id")) if author else 0,
        "author_online_color": catalog_id(ONLINE_COLORS, str(author.get("online_color") or "green"), "green") if author else "green",
        "like_count": likes["like_count"],
        "liked": likes["liked"],
        "is_best": int((question or {}).get("best_answer_id") or 0) == int(answer.get("id")),
    }


def question_choices(db, current_user, question_id):
    current_id = int(current_user["id"]) if current_user else 0
    answers = [answer for answer in db["answers"] if int(answer.get("question_id")) == int(question_id) and not answer.get("hidden")]
    choices = []
    for choice in db["choices"]:
        if int(choice.get("question_id")) != int(question_id):
            continue
        choice_id = int(choice["id"])
        choices.append(
            {
                **choice,
                "vote_count": len([answer for answer in answers if int(answer.get("choice_id") or 0) == choice_id]),
                "selected": bool(current_id and any(int(answer.get("choice_id") or 0) == choice_id and int(answer.get("user_id")) == current_id for answer in answers)),
            }
        )
    return choices


def dm_preview(message):
    amount = int(message.get("token_amount") or 0)
    body = str(message.get("body") or "")
    return f"{amount} token / {body}" if amount and body else (f"{amount} token" if amount else body)


def dm_summary(db, user_id):
    user_id = int(user_id)
    reads = db["dm_reads"].get(str(user_id), {})
    messages = sorted(
        [message for message in db["dms"] if int(message.get("from_id")) == user_id or int(message.get("to_id")) == user_id],
        key=lambda item: int(item.get("created_at") or 0),
        reverse=True,
    )
    unread = set()
    for message in messages:
        if int(message.get("to_id")) == user_id:
            partner = int(message.get("from_id"))
            if int(message.get("created_at") or 0) > int(reads.get(str(partner), reads.get(partner, 0)) or 0):
                unread.add(partner)
    if not messages:
        return {"latest": None, "unread_count": len(unread)}
    latest = messages[0]
    partner_id = int(latest.get("to_id")) if int(latest.get("from_id")) == user_id else int(latest.get("from_id"))
    partner = user_by_id(db, partner_id)
    return {
        "latest": {"partner": public_user(db, partner), "preview": dm_preview(latest), "created_at": latest.get("created_at")} if partner else None,
        "unread_count": len(unread),
    }


def current_user_from_cookie(handler, db):
    cookie_header = handler.headers.get("Cookie", "")
    jar = cookies.SimpleCookie(cookie_header)
    user_id = jar.get("qanda_user_id")
    if not user_id:
        return None
    user = user_by_id(db, user_id.value)
    if not user or int(user.get("timeout_until") or 0) > now():
        return None
    return user


class QandaHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print("%s - %s" % (self.address_string(), format % args))

    def send_json(self, payload, status=200, set_user_id=None, clear_cookie=False):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if set_user_id:
            self.send_header("Set-Cookie", f"qanda_user_id={int(set_user_id)}; Path=/; SameSite=Lax")
        if clear_cookie:
            self.send_header("Set-Cookie", "qanda_user_id=; Path=/; Max-Age=0; SameSite=Lax")
        self.end_headers()
        self.wfile.write(body)

    def read_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if not length:
            return {}
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except json.JSONDecodeError:
            return {}

    def require_user(self, db):
        user = current_user_from_cookie(self, db)
        if not user:
            raise ValueError("Login required.")
        return user

    def do_GET(self):
        if self.path.startswith("/api/"):
            self.handle_api("GET")
            return
        self.serve_static()

    def do_POST(self):
        if self.path.startswith("/api/"):
            self.handle_api("POST")
            return
        self.send_error(404)

    def do_DELETE(self):
        if self.path.startswith("/api/"):
            self.handle_api("DELETE")
            return
        self.send_error(404)

    def serve_static(self):
        parsed = urlparse(self.path)
        path = parsed.path
        file_path = ROOT / "static" / "index.html" if path in {"/", "/questions", "/ask", "/login", "/register", "/mypage", "/dm", "/shop", "/settings", "/admin"} or path.startswith(("/questions/", "/users/", "/dm/")) else ROOT / path.lstrip("/")
        if file_path.is_dir():
            file_path = file_path / "index.html"
        if not file_path.exists() or not file_path.resolve().is_relative_to(ROOT):
            self.send_error(404)
            return
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(str(file_path))[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def handle_api(self, method):
        try:
            parsed = urlparse(self.path)
            path = parsed.path
            query = parse_qs(parsed.query)
            body = self.read_body() if method in {"POST", "DELETE"} else {}
            with DB_LOCK:
                db = load_db()
                result, set_user_id, clear_cookie = self.route_api(db, method, path, query, body)
                save_db(db)
            self.send_json(result, set_user_id=set_user_id, clear_cookie=clear_cookie)
        except ValueError as exc:
            self.send_json({"error": str(exc)}, status=400)
        except Exception as exc:
            self.send_json({"error": f"Server error: {exc}"}, status=500)

    def route_api(self, db, method, path, query, body):
        set_user_id = None
        clear_cookie = False
        current = current_user_from_cookie(self, db)

        if path == "/api/me" and method == "GET":
            if current:
                self.apply_daily_rank_reward(db, current)
                current["last_seen_at"] = now()
            message = db["site_message"]
            return {
                "user": public_user(db, current, private=True) if current else None,
                "dm_summary": dm_summary(db, current["id"]) if current else None,
                "site_message": message.get("message") or "",
                "site_message_id": message.get("id") or "",
                "timeout_until": int(current.get("timeout_until") or 0) if current else 0,
            }, set_user_id, clear_cookie

        if path == "/api/categories" and method == "GET":
            return {"categories": CATEGORIES}, set_user_id, clear_cookie

        if path == "/api/ranking" and method == "GET":
            users = sorted([user for user in db["users"] if not user.get("banned")], key=lambda item: (-int(item.get("tokens") or 0), int(item.get("id"))))[:10]
            return {"users": [public_user(db, user) for user in users]}, set_user_id, clear_cookie

        if path == "/api/login" and method == "POST":
            login_id = str(body.get("name") or "").strip()
            user = next((item for item in db["users"] if (item.get("login_id") == login_id or item.get("name") == login_id) and item.get("password") == body.get("password") and not item.get("banned")), None)
            if not user:
                raise ValueError("Wrong username or password.")
            if int(user.get("timeout_until") or 0) > now():
                raise ValueError("You are timed out.")
            user["last_seen_at"] = now()
            return {"ok": True}, int(user["id"]), clear_cookie

        if path == "/api/register" and method == "POST":
            login_id = str(body.get("name") or "").strip()
            name = str(body.get("display_name") or body.get("name") or "").strip()
            password = str(body.get("password") or "")
            if not login_id or not name or not password:
                raise ValueError("Username and password are required.")
            if any(user.get("login_id") == login_id for user in db["users"]):
                raise ValueError("That sign-in ID is already used.")
            user = normalize_user(
                {
                    "id": next_id(db["users"]),
                    "login_id": login_id,
                    "name": name,
                    "icon": "",
                    "password": password,
                    "tokens": 0,
                    "is_admin": False,
                    "banned": False,
                    "timeout_until": 0,
                    "last_seen_at": now(),
                    "profile_change_free_used": False,
                    "online_color": "green",
                    "owned_online_colors": ["green"],
                    "post_color": "paper",
                    "owned_post_colors": ["paper"],
                    "created_at": now(),
                }
            )
            db["users"].append(user)
            return {"ok": True}, int(user["id"]), clear_cookie

        if path == "/api/logout" and method == "POST":
            return {"ok": True}, set_user_id, True

        if path == "/api/questions" and method == "GET":
            q = (query.get("q", [""])[0] or "").lower()
            category = query.get("category", [""])[0] or ""
            items = []
            for question in db["questions"]:
                if question.get("hidden"):
                    continue
                if q and q not in str(question.get("title", "")).lower() and q not in str(question.get("body", "")).lower():
                    continue
                if category and question.get("category") != category:
                    continue
                items.append(question)
            subscribed = subscriptions_for(db, current.get("id")) if current else set()
            items.sort(key=lambda item: (0 if active_boost_until(item) else 1, 0 if int(item.get("user_id")) in subscribed else 1, -int(item.get("created_at") or 0)))
            return {"questions": [public_question(db, current, item) for item in items]}, set_user_id, clear_cookie

        if path == "/api/questions" and method == "POST":
            user = self.require_user(db)
            answer_type = body.get("answer_type") if body.get("answer_type") in {"choice", "normal", "comment"} else "comment"
            title = str(body.get("title") or "").strip()
            text = str(body.get("body") or "").strip()
            category = str(body.get("category") or "").strip()
            post_color = catalog_id(POST_COLORS, str(body.get("post_color") or "paper"), "paper")
            if not title or len(text) < 10 or not category:
                raise ValueError("Title, body, and category are required.")
            if post_color not in owned_ids(user.get("owned_post_colors"), "paper", POST_COLORS):
                raise ValueError("You do not own that post color.")
            if post_color != "paper":
                if int(user.get("tokens") or 0) < POST_COLOR_APPLY_COST:
                    raise ValueError("Not enough tokens.")
                user["tokens"] = int(user.get("tokens") or 0) - POST_COLOR_APPLY_COST
            question = {
                "id": next_id(db["questions"]),
                "user_id": int(user["id"]),
                "title": title,
                "body": text,
                "photo": safe_photo(body.get("photo")),
                "post_color": post_color,
                "category": category,
                "answer_type": answer_type,
                "best_answer_id": None,
                "hidden": 0,
                "created_at": now(),
            }
            db["questions"].append(question)
            if answer_type == "choice":
                labels = [str(item or "").strip() for item in (body.get("choices") if isinstance(body.get("choices"), list) else [])]
                labels = [item for item in labels if item][:8]
                if len(labels) < 2:
                    raise ValueError("Add at least two choices.")
                for label in labels:
                    db["choices"].append({"id": next_id(db["choices"]), "question_id": int(question["id"]), "label": label, "created_at": question["created_at"]})
            return {"id": question["id"]}, set_user_id, clear_cookie

        if path.startswith("/api/questions/"):
            parts = path.split("/")
            question_id = int(parts[3]) if len(parts) > 3 and parts[3].isdigit() else 0
            question = next((item for item in db["questions"] if int(item.get("id")) == question_id and not item.get("hidden")), None)
            if not question:
                raise ValueError("Post not found.")
            if len(parts) == 4 and method == "GET":
                answers = sorted(
                    [public_answer(db, current, answer) for answer in db["answers"] if int(answer.get("question_id")) == question_id and not answer.get("hidden")],
                    key=lambda item: (-int(bool(item.get("is_best"))), int(item.get("created_at") or 0)),
                )
                return {"question": public_question(db, current, question), "answers": answers, "choices": question_choices(db, current, question_id)}, set_user_id, clear_cookie
            if len(parts) == 4 and method == "DELETE":
                user = self.require_user(db)
                if int(question.get("user_id")) != int(user["id"]):
                    raise ValueError("You can only delete your own post.")
                related_answers = [answer for answer in db["answers"] if int(answer.get("question_id")) == question_id]
                db["questions"] = [item for item in db["questions"] if int(item.get("id")) != question_id]
                db["answers"] = [answer for answer in db["answers"] if int(answer.get("question_id")) != question_id]
                db["choices"] = [choice for choice in db["choices"] if int(choice.get("question_id")) != question_id]
                db["likes"].pop(like_key("question", question_id), None)
                db["like_rewards"].pop(like_key("question", question_id), None)
                for answer in related_answers:
                    db["likes"].pop(like_key("answer", answer.get("id")), None)
                    db["like_rewards"].pop(like_key("answer", answer.get("id")), None)
                user["tokens"] = max(int(user.get("tokens") or 0) - 5, 0)
                return {"ok": True, "message": "Post deleted. -5 XP"}, set_user_id, clear_cookie
            if path.endswith("/boost") and method == "POST":
                user = self.require_user(db)
                if int(user.get("tokens") or 0) < BOOST_COST:
                    raise ValueError("Not enough tokens.")
                user["tokens"] = int(user.get("tokens") or 0) - BOOST_COST
                question["boost_until"] = now() + BOOST_SECONDS
                return {"ok": True, "boost_until": question["boost_until"], "message": "Boosted for 1 hour."}, set_user_id, clear_cookie
            if path.endswith("/answers") and method == "POST":
                user = self.require_user(db)
                answers = [answer for answer in db["answers"] if int(answer.get("question_id")) == question_id and int(answer.get("user_id")) == int(user["id"]) and not answer.get("hidden")]
                if question.get("answer_type") == "choice" and answers:
                    raise ValueError("You already voted.")
                if question.get("answer_type") == "comment" and answers:
                    raise ValueError("You already answered.")
                choice_id = int(body.get("choice_id") or 0)
                if question.get("answer_type") == "choice":
                    if not any(int(choice.get("id")) == choice_id and int(choice.get("question_id")) == question_id for choice in db["choices"]):
                        raise ValueError("Invalid choice.")
                    text = ""
                else:
                    text = str(body.get("body") or "").strip()
                    if len(text) < 10:
                        raise ValueError("Text is too short.")
                answer = {"id": next_id(db["answers"]), "question_id": question_id, "user_id": int(user["id"]), "body": text, "choice_id": choice_id or None, "hidden": 0, "created_at": now()}
                db["answers"].append(answer)
                return {"id": answer["id"], "earned_tokens": 0, "message": "Posted."}, set_user_id, clear_cookie
            if path.endswith("/best") and method == "POST":
                user = self.require_user(db)
                if int(question.get("user_id")) != int(user["id"]):
                    raise ValueError("Only the post owner can choose best answer.")
                if question.get("best_answer_id"):
                    raise ValueError("Best answer is already selected.")
                answer_id = int(body.get("answer_id") or 0)
                answer = next((item for item in db["answers"] if int(item.get("id")) == answer_id and int(item.get("question_id")) == question_id and not item.get("hidden")), None)
                if not answer:
                    raise ValueError("Answer not found.")
                question["best_answer_id"] = answer_id
                answerer = user_by_id(db, answer.get("user_id"))
                if answerer:
                    answerer["tokens"] = int(answerer.get("tokens") or 0) + 30
                return {"ok": True}, set_user_id, clear_cookie

        if path == "/api/like" and method == "POST":
            return self.toggle_like(db, body), set_user_id, clear_cookie

        if path == "/api/subscribe" and method == "POST":
            user = self.require_user(db)
            author_id = int(body.get("author_id") or 0)
            if author_id == int(user["id"]):
                raise ValueError("You cannot subscribe to yourself.")
            if not user_by_id(db, author_id):
                raise ValueError("User not found.")
            key = str(int(user["id"]))
            ids = [int(item) for item in db["subscriptions"].get(key, [])]
            subscribed = author_id not in ids
            db["subscriptions"][key] = ids + [author_id] if subscribed else [item for item in ids if item != author_id]
            if not db["subscriptions"][key]:
                db["subscriptions"].pop(key, None)
            return {"subscribed": subscribed, "message": "Subscribed." if subscribed else "Unsubscribed."}, set_user_id, clear_cookie

        if path == "/api/tokens/send" and method == "POST":
            return self.send_tokens(db, body), set_user_id, clear_cookie

        if path == "/api/shop" and method == "GET":
            user = self.require_user(db)
            return {"user": public_user(db, user, private=True), **self.shop_catalog(user)}, set_user_id, clear_cookie

        if path == "/api/shop/equip" and method == "POST":
            user = self.require_user(db)
            return self.buy_or_equip(db, user, body), set_user_id, clear_cookie

        if path == "/api/settings/profile" and method == "POST":
            user = self.require_user(db)
            name = str(body.get("name") or "").strip()[:40]
            if not name:
                raise ValueError("Name is required.")
            icon = safe_photo(body.get("icon")) or user.get("icon", "")
            changed = name != user.get("name") or icon != user.get("icon", "")
            if changed and user.get("profile_change_free_used"):
                if int(user.get("tokens") or 0) < PROFILE_CHANGE_COST:
                    raise ValueError("Not enough tokens.")
                user["tokens"] = int(user.get("tokens") or 0) - PROFILE_CHANGE_COST
            if changed:
                user["name"] = name
                user["icon"] = icon
                user["profile_change_free_used"] = True
            return {"user": public_user(db, user, private=True), "message": "Profile saved." if changed else "No changes."}, set_user_id, clear_cookie

        if path == "/api/mypage" and method == "GET":
            user = self.require_user(db)
            questions = sorted([public_question(db, user, item) for item in db["questions"] if int(item.get("user_id")) == int(user["id"])], key=lambda item: -int(item.get("created_at") or 0))
            answers = []
            for answer in db["answers"]:
                if int(answer.get("user_id")) == int(user["id"]):
                    item = public_answer(db, user, answer)
                    question = next((question for question in db["questions"] if int(question.get("id")) == int(answer.get("question_id"))), None)
                    item["question_title"] = question.get("title") if question else "Deleted question"
                    answers.append(item)
            answers.sort(key=lambda item: -int(item.get("created_at") or 0))
            users = sorted([public_user(db, item) for item in db["users"] if int(item.get("id")) != int(user["id"])], key=lambda item: item["name"])
            return {"questions": questions, "answers": answers, "users": users}, set_user_id, clear_cookie

        if path.startswith("/api/users/") and path.endswith("/posts") and method == "GET":
            user_id = int(path.split("/")[3])
            user = user_by_id(db, user_id)
            if not user:
                raise ValueError("User not found.")
            questions = sorted([public_question(db, current, item) for item in db["questions"] if int(item.get("user_id")) == user_id and not item.get("hidden")], key=lambda item: -int(item.get("created_at") or 0))
            return {"user": public_user(db, user), "questions": questions}, set_user_id, clear_cookie

        if path == "/api/dms" and method == "GET":
            user = self.require_user(db)
            users = sorted([public_user(db, item) for item in db["users"] if int(item.get("id")) != int(user["id"])], key=lambda item: item["name"])
            return {"users": users, "threads": self.dm_partners(db, user["id"])}, set_user_id, clear_cookie

        if path.startswith("/api/dms/") and method == "GET":
            user = self.require_user(db)
            partner_id = int(path.split("/")[3])
            partner = user_by_id(db, partner_id)
            if not partner or int(partner["id"]) == int(user["id"]):
                raise ValueError("User not found.")
            messages = sorted([message for message in db["dms"] if {int(message.get("from_id")), int(message.get("to_id"))} == {int(user["id"]), partner_id}], key=lambda item: int(item.get("created_at") or 0))
            latest = max([int(message.get("created_at") or 0) for message in messages] or [0])
            if latest:
                db["dm_reads"].setdefault(str(int(user["id"])), {})[str(partner_id)] = latest
            return {"partner": public_user(db, partner), "messages": messages}, set_user_id, clear_cookie

        if path == "/api/dms/send" and method == "POST":
            result = self.send_tokens(db, body, dm=True)
            return result, set_user_id, clear_cookie

        if path in {"/api/admin/posts", "/api/control-a/open"} and method in {"GET", "POST"}:
            if path == "/api/control-a/open":
                self.require_admin_password(db, body)
            else:
                user = self.require_user(db)
                if not user.get("is_admin"):
                    raise ValueError("Admin required.")
            return self.admin_payload(db, current), set_user_id, clear_cookie

        if path in {"/api/admin/command", "/api/admin/toggle"} and method == "POST":
            self.require_admin_password(db, body) if path == "/api/admin/command" else self.require_user(db)
            return self.admin_command(db, body), set_user_id, clear_cookie

        return {}, set_user_id, clear_cookie

    def apply_daily_rank_reward(self, db, user):
        top_ids = [int(item["id"]) for item in sorted(db["users"], key=lambda item: (-int(item.get("tokens") or 0), int(item.get("id"))))[:10]]
        if int(user["id"]) not in top_ids:
            return
        key = str(int(user["id"]))
        today = today_key()
        if db["rank_rewards"].get(key) == today:
            return
        user["tokens"] = int(user.get("tokens") or 0) + 10
        db["rank_rewards"][key] = today

    def toggle_like(self, db, body):
        user = self.require_user(db)
        target_type = "answer" if body.get("target_type") == "answer" else "question"
        target_id = int(body.get("target_id") or 0)
        target = next((item for item in (db["answers"] if target_type == "answer" else db["questions"]) if int(item.get("id")) == target_id and not item.get("hidden")), None)
        if not target:
            raise ValueError("Target not found.")
        if target_type == "answer":
            parent = next((item for item in db["questions"] if int(item.get("id")) == int(target.get("question_id"))), None)
            if parent and parent.get("answer_type") == "normal":
                raise ValueError("Normal comments cannot be liked.")
        if int(target.get("user_id")) == int(user["id"]):
            raise ValueError("You cannot like your own post.")
        key = like_key(target_type, target_id)
        liked_users = [int(item) for item in db["likes"].get(key, [])]
        rewarded_users = [int(item) for item in db["like_rewards"].get(key, [])]
        liked = int(user["id"]) not in liked_users
        db["likes"][key] = liked_users + [int(user["id"])] if liked else [item for item in liked_users if item != int(user["id"])]
        if not db["likes"][key]:
            db["likes"].pop(key, None)
        reward = liked and now() - int(target.get("created_at") or 0) <= LIKE_REWARD_WINDOW and int(user["id"]) not in rewarded_users
        remove_reward = not liked and int(user["id"]) in rewarded_users
        if reward:
            db["like_rewards"][key] = rewarded_users + [int(user["id"])]
        if remove_reward:
            db["like_rewards"][key] = [item for item in rewarded_users if item != int(user["id"])]
        if key in db["like_rewards"] and not db["like_rewards"][key]:
            db["like_rewards"].pop(key, None)
        owner = user_by_id(db, target.get("user_id"))
        if owner and (reward or remove_reward):
            owner["tokens"] = max(int(owner.get("tokens") or 0) + (10 if reward else -10), 0)
        return {"liked": liked, "likes": len(db["likes"].get(key, []))}

    def send_tokens(self, db, body, dm=False):
        sender = self.require_user(db)
        receiver = user_by_id(db, int(body.get("user_id") or 0))
        amount = int(float(body.get("amount") or 0))
        message = str(body.get("message") or "").strip()
        if not receiver or int(receiver["id"]) == int(sender["id"]):
            raise ValueError("User not found.")
        if dm and not message and amount <= 0:
            raise ValueError("Message or tokens are required.")
        if amount > 0:
            if int(sender.get("tokens") or 0) < amount:
                raise ValueError("Not enough tokens.")
            sender["tokens"] = int(sender.get("tokens") or 0) - amount
            receiver["tokens"] = int(receiver.get("tokens") or 0) + amount
        if dm:
            db["dms"].append({"id": next_id(db["dms"]), "from_id": int(sender["id"]), "to_id": int(receiver["id"]), "body": message, "token_amount": amount, "created_at": now()})
            return {"ok": True, "message": "DM sent."}
        return {"ok": True, "message": "Tokens sent."}

    def shop_catalog(self, user):
        online_owned = owned_ids(user.get("owned_online_colors"), "green", ONLINE_COLORS)
        post_owned = owned_ids(user.get("owned_post_colors"), "paper", POST_COLORS)
        return {
            "online_colors": [{**item, "name": item["nameEn"], "owned": item["id"] in online_owned, "equipped": user.get("online_color") == item["id"]} for item in ONLINE_COLORS],
            "post_colors": [{**item, "name": item["nameEn"], "owned": item["id"] in post_owned, "equipped": False} for item in POST_COLORS],
        }

    def buy_or_equip(self, db, user, body):
        item_type = "post" if body.get("item_type") == "post" else "online"
        catalog = POST_COLORS if item_type == "post" else ONLINE_COLORS
        item = next((entry for entry in catalog if entry["id"] == str(body.get("item_id") or "")), None)
        if not item:
            raise ValueError("Item not found.")
        owned_key = "owned_post_colors" if item_type == "post" else "owned_online_colors"
        equip_key = "post_color" if item_type == "post" else "online_color"
        default_id = "paper" if item_type == "post" else "green"
        owned = owned_ids(user.get(owned_key), default_id, catalog)
        message = "Equipped."
        if item["id"] not in owned:
            if int(user.get("tokens") or 0) < int(item.get("price") or 0):
                raise ValueError("Not enough tokens.")
            user["tokens"] = int(user.get("tokens") or 0) - int(item.get("price") or 0)
            owned.append(item["id"])
            message = "Bought."
        user[owned_key] = owned
        if item_type == "online":
            user[equip_key] = item["id"]
        return {"ok": True, "user": public_user(db, user, private=True), "message": message, "catalog": self.shop_catalog(user)}

    def dm_partners(self, db, user_id):
        user_id = int(user_id)
        latest = {}
        for message in db["dms"]:
            if int(message.get("from_id")) == user_id or int(message.get("to_id")) == user_id:
                partner_id = int(message.get("to_id")) if int(message.get("from_id")) == user_id else int(message.get("from_id"))
                if partner_id not in latest or int(message.get("created_at") or 0) > int(latest[partner_id].get("created_at") or 0):
                    latest[partner_id] = message
        rows = []
        for partner_id, message in latest.items():
            partner = user_by_id(db, partner_id)
            if partner:
                rows.append({"user": public_user(db, partner), "latest": message})
        return sorted(rows, key=lambda item: -int(item["latest"].get("created_at") or 0))

    def require_admin_password(self, db, body):
        if str(body.get("command_password") or "") != str(db.get("admin_password") or "RATGPT"):
            raise ValueError("Wrong Control A password.")

    def admin_payload(self, db, current):
        questions = sorted([public_question(db, current, item) for item in db["questions"]], key=lambda item: -int(item.get("created_at") or 0))
        answers = []
        for answer in db["answers"]:
            item = public_answer(db, current, answer)
            question = next((question for question in db["questions"] if int(question.get("id")) == int(answer.get("question_id"))), None)
            item["question_title"] = question.get("title") if question else "Deleted question"
            answers.append(item)
        answers.sort(key=lambda item: -int(item.get("created_at") or 0))
        return {"questions": questions, "answers": answers, "users": [public_user(db, user) for user in db["users"]], "ip_bans": db["ip_bans"], "device_id": self.client_address[0]}

    def admin_command(self, db, body):
        command = body.get("command")
        if command == "ban":
            user_id = int(body.get("user_id") or 0)
            db["users"] = [user for user in db["users"] if int(user.get("id")) != user_id]
            db["questions"] = [question for question in db["questions"] if int(question.get("user_id")) != user_id]
            db["answers"] = [answer for answer in db["answers"] if int(answer.get("user_id")) != user_id]
            db["dms"] = [message for message in db["dms"] if int(message.get("from_id")) != user_id and int(message.get("to_id")) != user_id]
            return {"ok": True, "message": "Account deleted."}
        if command == "tokens":
            target = user_by_id(db, int(body.get("user_id") or 0))
            if not target:
                raise ValueError("User not found.")
            target["tokens"] = max(int(target.get("tokens") or 0) + int(body.get("amount") or 0), 0)
            return {"ok": True}
        if command == "gift_all":
            amount = int(body.get("amount") or 0)
            for user in db["users"]:
                user["tokens"] = max(int(user.get("tokens") or 0) + amount, 0)
            message = str(body.get("message") or "").strip()
            if message:
                db["site_message"] = {"id": f"message-{now()}-{secrets.token_hex(3)}", "message": message}
            return {"ok": True}
        if command == "timeout":
            target = user_by_id(db, int(body.get("user_id") or 0))
            if not target:
                raise ValueError("User not found.")
            days = float(body.get("days") or 0)
            target["timeout_until"] = now() + round(days * 86400) if days > 0 else 0
            return {"ok": True}
        if command == "site_message":
            message = str(body.get("message") or "").strip()
            db["site_message"] = {"id": f"message-{now()}-{secrets.token_hex(3)}", "message": message} if message else {"id": "", "message": ""}
            return {"ok": True}
        if command == "change_password":
            password = str(body.get("new_password") or "")
            if len(password) < 4:
                raise ValueError("New password is too short.")
            db["admin_password"] = password
            return {"ok": True}
        if command == "toggle_visibility":
            target_type = body.get("target_type")
            target_id = int(body.get("target_id") or 0)
            items = db["answers"] if target_type == "answer" else db["questions"]
            target = next((item for item in items if int(item.get("id")) == target_id), None)
            if not target:
                raise ValueError("Target not found.")
            target["hidden"] = 1 if body.get("hidden") else 0
            return {"ok": True}
        return {"ok": True}


if __name__ == "__main__":
    print(f"QandA Hub shared server: http://127.0.0.1:{PORT}/")
    print(f"Data file: {DATA_PATH}")
    ThreadingHTTPServer(("0.0.0.0", PORT), QandaHandler).serve_forever()
