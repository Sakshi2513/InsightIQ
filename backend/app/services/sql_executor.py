import pandas as pd

from app.core.database import engine


def execute_sql(query):

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")