import json
import secrets

from fastapi import FastAPI, WebSocket, WebSocketDisconnect


app = FastAPI(title="OddCraft Dice Demo")


def spin_dice() -> list[int]:
    return [secrets.randbelow(6) + 1 for _ in range(3)]


def payout_for(dice: list[int]) -> int:
    unique = len(set(dice))
    if unique == 1:
        return dice[0] * 100
    if unique == 2:
        return 25
    return 0


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.websocket("/ws")
async def game_socket(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            payload = json.loads(await websocket.receive_text())
            if payload.get("action") != "spin" or payload.get("bet") != 20:
                await websocket.send_json({"error": "invalid_request"})
                continue
            dice = spin_dice()
            await websocket.send_json({"dice": dice, "payout": payout_for(dice)})
    except (WebSocketDisconnect, json.JSONDecodeError):
        return
