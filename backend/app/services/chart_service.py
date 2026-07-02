def detect_chart(question: str):

    question = question.lower()

    if "country" in question:
        return "bar"

    if "sales" in question:
        return "bar"

    if "month" in question:
        return "line"

    if "trend" in question:
        return "line"

    return None