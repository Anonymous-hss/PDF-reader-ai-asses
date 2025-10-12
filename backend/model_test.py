import google.generativeai as genai

genai.configure(api_key="AIzaSyAAboNzUbj3q9LbInl6vNDrw0OJfFmFk_k")

models = list(genai.list_models())
print(models)
