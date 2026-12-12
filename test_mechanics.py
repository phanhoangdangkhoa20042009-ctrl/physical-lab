import asyncio
import os
from dotenv import load_dotenv
from browser_use import Agent, Browser, ChatBrowserUse, ChatGoogle

load_dotenv()

async def main():
    browser = Browser(headless=False, disable_security=True)
    
    # Use Gemini model for the agent (using the project's API key)
    api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY or GOOGLE_API_KEY not found in environment.")
        return

    os.environ["GEMINI_API_KEY"] = api_key
    llm = ChatGoogle(model='gemini-2.5-pro')

    task = """
    Bạn là Kỹ sư QA Tối cao (Holistic Backtester) và một Chuyên gia Vật lý cho một Physics Engine giáo dục. 
    Nhiệm vụ của bạn là bẻ gãy hệ thống VÀ kiểm định độ chân thực vật lý (Real-world Phenomenon Validation). Hãy đóng vai một chuyên gia vật lý cực kỳ soi mói.
    Truy cập http://localhost:3000 -> chuyển sang 'Lắp Ráp Cơ Học (MỚI)'. Bạn PHẢI thực hiện kiểm tra 5 cấp độ sau:
    1. Level 1 (Happy Path): Click 'TẠO CON LẮC', bấm 'START PHYSICS'.
    2. Level 2 (Chaos Interaction): Đang chạy thì lấy chuột kéo thả (drag) con lắc ném lung tung thật mạnh. Tắt bật 'SLO-MO' và 'REWIND' liên tục.
    3. Level 3 (Real-World Validation): Quan sát kỹ Bằng mắt và Bằng thông số (Holographic Vectors):
       - Gia tốc rơi có giống g = 9.81m/s² không, hay giống rơi trên mặt trăng/cartoon?
       - Lực căng (Tension) có hoạt động đúng vật lý không (kết hợp trọng lực và lực hướng tâm T = mg + mv²/l)?
       - Hiện tượng tắt dần (damping): Con lắc có dao động chậm dần do lực cản không khí thực tế không, hay chạy vĩnh cửu vô lý?
       - Khi ném tạ thật mạnh làm đứt dây, dây đứt có tự nhiên không, và quỹ đạo ném ngang (parabol) sau khi đứt có chuẩn vật lý không?
    4. Level 4 (Stress & Abuse): Nhấn 'TẠO CON LẮC' hoặc 'TEST ĐỨT DÂY' liên tục 15 lần. Xem có sập FPS không.
    5. Level 5 (Lifecycle & Memory): Bấm 'STOP (EDIT)'. Mở Sidebar, chuyển sang màn hình 'Mạch Điện Từ' hoặc Lab khác, rồi quay lại 'Lắp Ráp Cơ Học'. Bấm 'START PHYSICS' xem trạng thái UI và 3D có bị kẹt rác bộ nhớ (Zombie state) không.
    Kết thúc bài test, xuất ra một báo cáo cực kỳ chi tiết, chấm điểm nghiêm ngặt về độ "Thực tế của Hiện tượng Vật lý" và độ "Trâu bò của Ứng dụng".
    """
    
    print("Starting Browser-Use Agent...")
    agent = Agent(
        task=task,
        llm=llm,
        browser=browser,
    )
    
    result = await agent.run()
    print("\nTest Results:")
    print(result)

if __name__ == "__main__":
    asyncio.run(main())
