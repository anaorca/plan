import base64

with open("c:\Users\Lenovo\Desktop\Taller 1\logo-aa.png", "rb") as image_file:
    encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
    print(encoded_string)
