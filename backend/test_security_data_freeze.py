"""
Step 3 Security & Data Isolation Verification Suite.
Verifies multi-user isolation, 401 unauthenticated guards, account export/deletion
completeness, failed-AI quota preservation, input-length limits, and reset token lifecycle.
"""
import os
import sys
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

os.environ.setdefault("APP_ENV", "testing")
os.environ.setdefault("SECRET_KEY", "test_secret_key_at_least_32_characters_long_for_security_ci")
os.environ.setdefault("DATABASE_URL", "sqlite:///./freeze_security_test.db")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:5173")
os.environ.setdefault("GROQ_API_KEY", "mock_ci_groq_key_do_not_use_real")

sys.path.insert(0, os.path.dirname(__file__))

from fastapi.testclient import TestClient
from database import Base, engine, SessionLocal
import models
from main import app


def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def run_tests():
    setup_db()
    client = TestClient(app)

    # 1. Unauthenticated requests return 401
    for method, path in [
        ("GET", "/account"),
        ("GET", "/account/export"),
        ("GET", "/account/ai-usage"),
        ("GET", "/roadmaps"),
        ("GET", "/roadmaps/1"),
        ("GET", "/roadmaps/1/workspace"),
        ("DELETE", "/roadmaps/1"),
    ]:
        res = client.request(method, path)
        assert res.status_code == 401, f"{method} {path} expected 401, got {res.status_code}"
    print("[PASS] 1. Unauthenticated protected routes return 401")

    # Register User A and User B
    r_a = client.post("/auth/signup", json={"email": "usera@example.com", "password": "password123"})
    assert r_a.status_code == 200, r_a.text
    token_a = r_a.json()["access_token"]
    hdr_a = {"Authorization": f"Bearer {token_a}"}

    r_b = client.post("/auth/signup", json={"email": "userb@example.com", "password": "password123"})
    assert r_b.status_code == 200, r_b.text
    token_b = r_b.json()["access_token"]
    hdr_b = {"Authorization": f"Bearer {token_b}"}

    # Seed a roadmap for User A directly via DB so no external AI call is needed
    db = SessionLocal()
    try:
        user_a = db.query(models.User).filter(models.User.email == "usera@example.com").first()
        user_b = db.query(models.User).filter(models.User.email == "userb@example.com").first()
        rm = models.Roadmap(
            user_id=user_a.id,
            original_idea="User A private project",
            data={
                "schema_version": 2,
                "project_summary": {"title": "Private A"},
                "implementation_plan": [
                    {"phase": 1, "name": "Setup", "tasks": [{"task": "Init repo"}]}
                ],
            },
        )
        db.add(rm)
        db.commit()
        db.refresh(rm)
        roadmap_id = rm.id
        user_a_id = user_a.id
    finally:
        db.close()

    # 2. User B cannot read, update, delete, or list User A's project/progress/viva
    assert len(client.get("/roadmaps", headers=hdr_b).json()) == 0, "User B must not list User A's projects"
    for method, path, body in [
        ("GET", f"/roadmaps/{roadmap_id}", None),
        ("GET", f"/roadmaps/{roadmap_id}/workspace", None),
        ("PATCH", f"/roadmaps/{roadmap_id}/tasks/p1.init-repo", {"status": "done"}),
        ("POST", f"/roadmaps/{roadmap_id}/viva", {"idea": "x", "roadmap_data": {}}),
        ("DELETE", f"/roadmaps/{roadmap_id}", None),
    ]:
        res = client.request(method, path, headers=hdr_b, json=body)
        assert res.status_code in (403, 404), f"User B {method} {path} got {res.status_code}"
    print("[PASS] 2. Multi-user isolation enforced across list, read, workspace, task update, viva, and delete")

    # 3. Input-length limit check (>5000 chars rejected on /plan)
    long_idea = "a" * 5001
    res_long = client.post("/plan", headers=hdr_a, json={"idea": long_idea})
    assert res_long.status_code == 422, f"Expected 422 for oversized idea, got {res_long.status_code}"
    print("[PASS] 3. Input-length limit enforced (422 on >5000 char idea)")

    # 4. Failed AI generation does NOT consume daily quota
    before_usage = client.get("/account/ai-usage", headers=hdr_a).json()["usage"]["plan"]["used"]
    with patch("time.sleep"), patch("requests.post", side_effect=RuntimeError("Simulated AI failure")):
        res_fail = client.post("/plan", headers=hdr_a, json={"idea": "Build a task tracker"})
        assert res_fail.status_code >= 500 or res_fail.json().get("error") is True
    after_usage = client.get("/account/ai-usage", headers=hdr_a).json()["usage"]["plan"]["used"]
    assert after_usage == before_usage, f"Quota consumed on failure: before={before_usage}, after={after_usage}"
    print("[PASS] 4. Failed AI generation does not consume daily quota")

    # 5. Password reset token is single-use and expires
    db = SessionLocal()
    try:
        raw_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
        prt = models.PasswordResetToken(
            user_id=user_a_id,
            token_hash=token_hash,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=15),
        )
        db.add(prt)
        db.commit()
    finally:
        db.close()

    res_reset1 = client.post("/auth/reset-password", json={"token": raw_token, "new_password": "newpassword123"})
    assert res_reset1.status_code == 200, f"Valid reset failed: {res_reset1.text}"
    res_reset2 = client.post("/auth/reset-password", json={"token": raw_token, "new_password": "anotherpassword123"})
    assert res_reset2.status_code == 400, f"Single-use token reuse should fail with 400, got {res_reset2.status_code}"

    # Expired token rejected
    db = SessionLocal()
    try:
        exp_token = secrets.token_urlsafe(32)
        exp_hash = hashlib.sha256(exp_token.encode()).hexdigest()
        db.add(models.PasswordResetToken(
            user_id=user_a_id,
            token_hash=exp_hash,
            expires_at=datetime.now(timezone.utc) - timedelta(minutes=5),
        ))
        db.commit()
    finally:
        db.close()
    res_exp = client.post("/auth/reset-password", json={"token": exp_token, "new_password": "newpassword456"})
    assert res_exp.status_code == 400, f"Expired token should fail with 400, got {res_exp.status_code}"
    print("[PASS] 5. Password reset token is single-use and rejects expired tokens")

    # 6. Export includes user data & delete account removes all rows across every table
    exp_data = client.get("/account/export", headers=hdr_a).json()
    assert exp_data["account"]["email"] == "usera@example.com"
    assert len(exp_data["roadmaps"]) == 1
    assert "project_task_states" in exp_data

    res_del = client.request("DELETE", "/account", headers=hdr_a, json={"password": "newpassword123"})
    assert res_del.status_code == 200, f"Account delete failed: {res_del.text}"

    db = SessionLocal()
    try:
        assert db.query(models.User).filter(models.User.id == user_a_id).count() == 0
        assert db.query(models.Roadmap).filter(models.Roadmap.user_id == user_a_id).count() == 0
        assert db.query(models.ProjectTaskState).filter(models.ProjectTaskState.user_id == user_a_id).count() == 0
        assert db.query(models.PasswordResetToken).filter(models.PasswordResetToken.user_id == user_a_id).count() == 0
        assert db.query(models.AIUsageEvent).filter(models.AIUsageEvent.user_id == user_a_id).count() == 0
    finally:
        db.close()
    print("[PASS] 6. Account export & complete cross-table deletion verified")
    print("ALL STEP 3 SECURITY & DATA ISOLATION CHECKS PASSED!")


if __name__ == "__main__":
    run_tests()
    try:
        engine.dispose()
        if os.path.exists("freeze_security_test.db"):
            os.remove("freeze_security_test.db")
    except Exception:
        pass
